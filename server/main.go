package main

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/mojocn/base64Captcha"
	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"
)

type App struct {
	db        *sql.DB
	jwtSecret []byte
	captcha   *base64Captcha.Captcha
	limiter   *rateLimiter
}

type rateRecord struct {
	count   int
	resetAt time.Time
}

type lockRecord struct {
	failures    int
	lockedUntil time.Time
}

type rateLimiter struct {
	mu      sync.Mutex
	ipHits  map[string]*rateRecord
	accLock map[string]*lockRecord
}

func newRateLimiter() *rateLimiter {
	return &rateLimiter{
		ipHits:  make(map[string]*rateRecord),
		accLock: make(map[string]*lockRecord),
	}
}

func (rl *rateLimiter) allowIP(ip string, maxHits int, window time.Duration) bool {
	rl.mu.Lock()
	defer rl.mu.Unlock()
	now := time.Now()
	rec, ok := rl.ipHits[ip]
	if !ok || now.After(rec.resetAt) {
		rl.ipHits[ip] = &rateRecord{count: 1, resetAt: now.Add(window)}
		return true
	}
	if rec.count >= maxHits {
		return false
	}
	rec.count++
	return true
}

func (rl *rateLimiter) isAccountLocked(username string) bool {
	rl.mu.Lock()
	defer rl.mu.Unlock()
	rec, ok := rl.accLock[username]
	if !ok {
		return false
	}
	if time.Now().After(rec.lockedUntil) && !rec.lockedUntil.IsZero() {
		delete(rl.accLock, username)
		return false
	}
	return !rec.lockedUntil.IsZero()
}

func (rl *rateLimiter) recordFailure(username string) {
	rl.mu.Lock()
	defer rl.mu.Unlock()
	rec, ok := rl.accLock[username]
	if !ok {
		rec = &lockRecord{}
		rl.accLock[username] = rec
	}
	rec.failures++
	if rec.failures >= 5 {
		rec.lockedUntil = time.Now().Add(15 * time.Minute)
	}
}

func (rl *rateLimiter) clearFailure(username string) {
	rl.mu.Lock()
	defer rl.mu.Unlock()
	delete(rl.accLock, username)
}

type StudentDTO struct {
	ID        int64  `json:"id"`
	ClassID   int64  `json:"classId"`
	Name      string `json:"name"`
	StudentNo string `json:"studentNo"`
	Note      string `json:"note"`
}

type ClassDTO struct {
	ID       int64        `json:"id"`
	Name     string       `json:"name"`
	Students []StudentDTO `json:"students"`
}

func main() {
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "teacher_nav.db"
	}

	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		log.Fatalf("open db: %v", err)
	}
	defer db.Close()

	if err := initDB(db); err != nil {
		log.Fatalf("init db: %v", err)
	}

	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		buf := make([]byte, 32)
		_, _ = rand.Read(buf)
		secret = hex.EncodeToString(buf)
		log.Println("提示: 未设置 JWT_SECRET，已生成本次运行的临时密钥")
	}

	driver := base64Captcha.NewDriverDigit(44, 130, 4, 0.4, 40)
	store := base64Captcha.NewMemoryStore(2000, 5*time.Minute)

	app := &App{
		db:        db,
		jwtSecret: []byte(secret),
		captcha:   base64Captcha.NewCaptcha(driver, store),
		limiter:   newRateLimiter(),
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", app.handleHealth)
	mux.HandleFunc("POST /api/feedback", app.handleCreateFeedback)
	mux.HandleFunc("GET /api/favorites", app.requireAuth(app.handleGetFavorites))
	mux.HandleFunc("PUT /api/favorites", app.requireAuth(app.handlePutFavorites))
	mux.HandleFunc("GET /api/auth/captcha", app.handleCaptcha)
	mux.HandleFunc("POST /api/auth/register", app.handleRegister)
	mux.HandleFunc("POST /api/auth/login", app.handleLogin)
	mux.HandleFunc("GET /api/auth/me", app.requireAuth(app.handleMe))

	// 班级与学生 CRUD 接口（users 1:N classes 1:N students）
	mux.HandleFunc("GET /api/classes", app.requireAuth(app.handleGetClasses))
	mux.HandleFunc("PUT /api/classes", app.requireAuth(app.handleSyncClasses))
	mux.HandleFunc("POST /api/classes", app.requireAuth(app.handleCreateClass))
	mux.HandleFunc("PATCH /api/classes/{id}", app.requireAuth(app.handleRenameClass))
	mux.HandleFunc("DELETE /api/classes/{id}", app.requireAuth(app.handleDeleteClass))
	mux.HandleFunc("POST /api/classes/{id}/students/batch", app.requireAuth(app.handleBatchAddStudents))
	mux.HandleFunc("PATCH /api/students/{id}", app.requireAuth(app.handleUpdateStudent))
	mux.HandleFunc("DELETE /api/students/{id}", app.requireAuth(app.handleDeleteStudent))

	addr := os.Getenv("ADDR")
	if addr == "" {
		addr = ":8080"
	}

	log.Printf("青禾教研 Go 服务已启动: http://127.0.0.1%s", addr)
	if err := http.ListenAndServe(addr, withCORS(mux)); err != nil {
		log.Fatal(err)
	}
}

func initDB(db *sql.DB) error {
	if _, err := db.Exec(`PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;`); err != nil {
		return err
	}

	// 若存在旧版单 JSON 结构的 classes 表，自动重建为关系表
	var hasNameCol bool
	rows, err := db.Query(`PRAGMA table_info(classes)`)
	if err == nil {
		defer rows.Close()
		var cid int
		var colName, colType string
		var notNull, pk int
		var dflt sql.NullString
		for rows.Next() {
			if scanErr := rows.Scan(&cid, &colName, &colType, &notNull, &dflt, &pk); scanErr == nil {
				if colName == "name" {
					hasNameCol = true
				}
			}
		}
		if !hasNameCol {
			_, _ = db.Exec(`DROP TABLE IF EXISTS classes;`)
		}
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			username TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		);

		CREATE TABLE IF NOT EXISTS classes (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			user_id INTEGER NOT NULL,
			name TEXT NOT NULL,
			sort_order INTEGER NOT NULL DEFAULT 0,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
		);
		CREATE INDEX IF NOT EXISTS idx_classes_user_id ON classes(user_id);

		CREATE TABLE IF NOT EXISTS students (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			class_id INTEGER NOT NULL,
			name TEXT NOT NULL,
			student_no TEXT NOT NULL DEFAULT '',
			note TEXT NOT NULL DEFAULT '',
			sort_order INTEGER NOT NULL DEFAULT 0,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY(class_id) REFERENCES classes(id) ON DELETE CASCADE
		);
		CREATE INDEX IF NOT EXISTS idx_students_class_id ON students(class_id);

		CREATE TABLE IF NOT EXISTS feedbacks (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			user_id INTEGER,
			type TEXT NOT NULL,
			target_name TEXT NOT NULL DEFAULT '',
			target_url TEXT NOT NULL DEFAULT '',
			content TEXT NOT NULL,
			contact TEXT NOT NULL DEFAULT '',
			page_url TEXT NOT NULL DEFAULT '',
			ip TEXT NOT NULL DEFAULT '',
			status TEXT NOT NULL DEFAULT 'pending',
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
		);
		CREATE INDEX IF NOT EXISTS idx_feedbacks_created_at ON feedbacks(created_at DESC);

		CREATE TABLE IF NOT EXISTS user_favorites (
			user_id INTEGER PRIMARY KEY,
			site_ids TEXT NOT NULL DEFAULT '[]',
			updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
		);
	`)
	return err
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func clientIP(r *http.Request) string {
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		return strings.TrimSpace(strings.Split(xff, ",")[0])
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func (a *App) handleHealth(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (a *App) handleCaptcha(w http.ResponseWriter, r *http.Request) {
	if !a.limiter.allowIP(clientIP(r)+":captcha", 30, time.Minute) {
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "请求过于频繁，请稍后再试"})
		return
	}
	id, b64s, _, err := a.captcha.Generate()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "验证码生成失败"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{
		"captchaId": id,
		"image":     b64s,
	})
}

type authPayload struct {
	Username    string `json:"username"`
	Password    string `json:"password"`
	CaptchaID   string `json:"captchaId"`
	CaptchaCode string `json:"captchaCode"`
}

func (a *App) handleRegister(w http.ResponseWriter, r *http.Request) {
	if !a.limiter.allowIP(clientIP(r)+":auth", 15, time.Minute) {
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "操作太频繁，请 1 分钟后再试"})
		return
	}

	var req authPayload
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}

	username := strings.TrimSpace(req.Username)
	if len(username) < 2 || len(username) > 32 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "账号长度需为 2~32 个字符"})
		return
	}
	if len(req.Password) < 6 || len(req.Password) > 64 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "密码长度需为 6~64 位"})
		return
	}
	if !a.captcha.Verify(req.CaptchaID, strings.TrimSpace(req.CaptchaCode), true) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "图形验证码错误或已过期"})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "服务器处理失败"})
		return
	}

	res, err := a.db.Exec("INSERT INTO users (username, password_hash) VALUES (?, ?)", username, string(hash))
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "该账号已被注册"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "注册失败"})
		return
	}

	userID, _ := res.LastInsertId()
	token, err := a.issueToken(userID, username)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "签发令牌失败"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"token": token,
		"user":  map[string]any{"id": userID, "username": username},
	})
}

func (a *App) handleLogin(w http.ResponseWriter, r *http.Request) {
	if !a.limiter.allowIP(clientIP(r)+":auth", 20, time.Minute) {
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "操作太频繁，请稍后再试"})
		return
	}

	var req authPayload
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}

	username := strings.TrimSpace(req.Username)
	if username == "" || req.Password == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请输入账号和密码"})
		return
	}
	if a.limiter.isAccountLocked(username) {
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "连续失败次数过多，请 15 分钟后再试"})
		return
	}
	if !a.captcha.Verify(req.CaptchaID, strings.TrimSpace(req.CaptchaCode), true) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "图形验证码错误或已过期"})
		return
	}

	var userID int64
	var hash string
	err := a.db.QueryRow("SELECT id, password_hash FROM users WHERE username = ?", username).Scan(&userID, &hash)
	if err != nil {
		a.limiter.recordFailure(username)
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "账号或密码错误"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(req.Password)); err != nil {
		a.limiter.recordFailure(username)
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "账号或密码错误"})
		return
	}

	a.limiter.clearFailure(username)
	token, err := a.issueToken(userID, username)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "签发令牌失败"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"token": token,
		"user":  map[string]any{"id": userID, "username": username},
	})
}

func (a *App) issueToken(userID int64, username string) (string, error) {
	claims := jwt.MapClaims{
		"uid":      userID,
		"username": username,
		"exp":      time.Now().Add(7 * 24 * time.Hour).Unix(),
	}
	t := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return t.SignedString(a.jwtSecret)
}

func (a *App) parseAuth(r *http.Request) (int64, string, error) {
	auth := r.Header.Get("Authorization")
	if !strings.HasPrefix(auth, "Bearer ") {
		return 0, "", errors.New("missing token")
	}
	raw := strings.TrimPrefix(auth, "Bearer ")
	parsed, err := jwt.Parse(raw, func(t *jwt.Token) (any, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return a.jwtSecret, nil
	})
	if err != nil || !parsed.Valid {
		return 0, "", errors.New("invalid token")
	}
	claims, ok := parsed.Claims.(jwt.MapClaims)
	if !ok {
		return 0, "", errors.New("invalid claims")
	}
	uidFloat, ok1 := claims["uid"].(float64)
	username, ok2 := claims["username"].(string)
	if !ok1 || !ok2 {
		return 0, "", errors.New("invalid payload")
	}
	return int64(uidFloat), username, nil
}

type authedHandler func(w http.ResponseWriter, r *http.Request, userID int64, username string)

func (a *App) requireAuth(fn authedHandler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		uid, username, err := a.parseAuth(r)
		if err != nil {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "请先登录"})
			return
		}
		fn(w, r, uid, username)
	}
}

func (a *App) handleMe(w http.ResponseWriter, r *http.Request, userID int64, username string) {
	writeJSON(w, http.StatusOK, map[string]any{
		"user": map[string]any{"id": userID, "username": username},
	})
}

func (a *App) listUserClasses(userID int64) ([]ClassDTO, error) {
	rows, err := a.db.Query(
		`SELECT id, name FROM classes WHERE user_id = ? ORDER BY sort_order ASC, id ASC`,
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	classes := []ClassDTO{}
	classIndex := map[int64]int{}
	for rows.Next() {
		var c ClassDTO
		if err := rows.Scan(&c.ID, &c.Name); err != nil {
			return nil, err
		}
		c.Students = []StudentDTO{}
		classIndex[c.ID] = len(classes)
		classes = append(classes, c)
	}

	if len(classes) == 0 {
		return classes, nil
	}

	sRows, err := a.db.Query(`
		SELECT s.id, s.class_id, s.name, s.student_no, s.note
		FROM students s
		INNER JOIN classes c ON s.class_id = c.id
		WHERE c.user_id = ?
		ORDER BY s.sort_order ASC, s.id ASC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer sRows.Close()

	for sRows.Next() {
		var s StudentDTO
		if err := sRows.Scan(&s.ID, &s.ClassID, &s.Name, &s.StudentNo, &s.Note); err != nil {
			return nil, err
		}
		if idx, ok := classIndex[s.ClassID]; ok {
			classes[idx].Students = append(classes[idx].Students, s)
		}
	}

	return classes, nil
}

func (a *App) handleGetClasses(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	classes, err := a.listUserClasses(userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "读取班级失败"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"classes": classes})
}

func (a *App) handleSyncClasses(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	var body struct {
		Classes []struct {
			Name     string   `json:"name"`
			Students []string `json:"students"`
		} `json:"classes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "班级数据格式错误"})
		return
	}

	tx, err := a.db.Begin()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "事务启动失败"})
		return
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`DELETE FROM classes WHERE user_id = ?`, userID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "同步班级失败"})
		return
	}

	for cIdx, c := range body.Classes {
		name := strings.TrimSpace(c.Name)
		if name == "" {
			continue
		}
		res, err := tx.Exec(
			`INSERT INTO classes (user_id, name, sort_order) VALUES (?, ?, ?)`,
			userID, name, cIdx,
		)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "保存班级失败"})
			return
		}
		cid, _ := res.LastInsertId()
		for sIdx, sName := range c.Students {
			trimmed := strings.TrimSpace(sName)
			if trimmed == "" {
				continue
			}
			if _, err := tx.Exec(
				`INSERT INTO students (class_id, name, sort_order) VALUES (?, ?, ?)`,
				cid, trimmed, sIdx,
			); err != nil {
				writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "保存学生失败"})
				return
			}
		}
	}

	if err := tx.Commit(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "提交失败"})
		return
	}

	classes, _ := a.listUserClasses(userID)
	writeJSON(w, http.StatusOK, map[string]any{"classes": classes})
}

func (a *App) handleCreateClass(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	var body struct {
		Name string `json:"name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}
	name := strings.TrimSpace(body.Name)
	if name == "" || len([]rune(name)) > 30 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "班级名称不能为空且不超过 30 字"})
		return
	}

	res, err := a.db.Exec(`INSERT INTO classes (user_id, name) VALUES (?, ?)`, userID, name)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "创建班级失败"})
		return
	}
	id, _ := res.LastInsertId()
	writeJSON(w, http.StatusCreated, map[string]any{
		"class": ClassDTO{ID: id, Name: name, Students: []StudentDTO{}},
	})
}

func (a *App) handleRenameClass(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	classID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || classID <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "无效的班级 ID"})
		return
	}
	var body struct {
		Name string `json:"name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}
	name := strings.TrimSpace(body.Name)
	if name == "" || len([]rune(name)) > 30 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "班级名称不能为空且不超过 30 字"})
		return
	}

	res, err := a.db.Exec(
		`UPDATE classes SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
		name, classID, userID,
	)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "更新班级失败"})
		return
	}
	if affected, _ := res.RowsAffected(); affected == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "班级不存在"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (a *App) handleDeleteClass(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	classID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || classID <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "无效的班级 ID"})
		return
	}
	res, err := a.db.Exec(`DELETE FROM classes WHERE id = ? AND user_id = ?`, classID, userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "删除班级失败"})
		return
	}
	if affected, _ := res.RowsAffected(); affected == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "班级不存在"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (a *App) handleBatchAddStudents(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	classID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || classID <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "无效的班级 ID"})
		return
	}

	var ownerID int64
	if err := a.db.QueryRow(`SELECT user_id FROM classes WHERE id = ?`, classID).Scan(&ownerID); err != nil || ownerID != userID {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "班级不存在"})
		return
	}

	var body struct {
		Replace  bool `json:"replace"`
		Students []struct {
			Name      string `json:"name"`
			StudentNo string `json:"studentNo"`
			Note      string `json:"note"`
		} `json:"students"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}

	tx, err := a.db.Begin()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "事务启动失败"})
		return
	}
	defer tx.Rollback()

	if body.Replace {
		if _, err := tx.Exec(`DELETE FROM students WHERE class_id = ?`, classID); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "清空旧名单失败"})
			return
		}
	}

	created := []StudentDTO{}
	for idx, s := range body.Students {
		name := strings.TrimSpace(s.Name)
		if name == "" {
			continue
		}
		stuNo := strings.TrimSpace(s.StudentNo)
		note := strings.TrimSpace(s.Note)
		res, err := tx.Exec(
			`INSERT INTO students (class_id, name, student_no, note, sort_order) VALUES (?, ?, ?, ?, ?)`,
			classID, name, stuNo, note, idx,
		)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "导入学生失败"})
			return
		}
		sid, _ := res.LastInsertId()
		created = append(created, StudentDTO{
			ID:        sid,
			ClassID:   classID,
			Name:      name,
			StudentNo: stuNo,
			Note:      note,
		})
	}

	if err := tx.Commit(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "保存失败"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"students": created})
}

func (a *App) handleUpdateStudent(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	studentID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || studentID <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "无效的学生 ID"})
		return
	}

	var body struct {
		Name      string `json:"name"`
		StudentNo string `json:"studentNo"`
		Note      string `json:"note"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}
	name := strings.TrimSpace(body.Name)
	if name == "" || len([]rune(name)) > 30 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "学生姓名不能为空"})
		return
	}

	res, err := a.db.Exec(`
		UPDATE students
		SET name = ?, student_no = ?, note = ?, updated_at = CURRENT_TIMESTAMP
		WHERE id = ? AND class_id IN (SELECT id FROM classes WHERE user_id = ?)
	`, name, strings.TrimSpace(body.StudentNo), strings.TrimSpace(body.Note), studentID, userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "更新学生失败"})
		return
	}
	if affected, _ := res.RowsAffected(); affected == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "学生不存在"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (a *App) handleDeleteStudent(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	studentID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || studentID <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "无效的学生 ID"})
		return
	}

	res, err := a.db.Exec(`
		DELETE FROM students
		WHERE id = ? AND class_id IN (SELECT id FROM classes WHERE user_id = ?)
	`, studentID, userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "删除学生失败"})
		return
	}
	if affected, _ := res.RowsAffected(); affected == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "学生不存在"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func truncateRunes(s string, maxLen int) string {
	runes := []rune(strings.TrimSpace(s))
	if len(runes) <= maxLen {
		return string(runes)
	}
	return string(runes[:maxLen])
}

func (a *App) handleCreateFeedback(w http.ResponseWriter, r *http.Request) {
	ip := clientIP(r)
	if !a.limiter.allowIP(ip+":feedback", 5, time.Minute) {
		writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "提交过于频繁，请 1 分钟后再试"})
		return
	}

	var body struct {
		Type       string `json:"type"`
		TargetName string `json:"targetName"`
		TargetUrl  string `json:"targetUrl"`
		Content    string `json:"content"`
		Contact    string `json:"contact"`
		PageUrl    string `json:"pageUrl"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}

	content := strings.TrimSpace(body.Content)
	if content == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请填写详细说明"})
		return
	}
	if len([]rune(content)) > 800 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "详细说明不能超过 800 字"})
		return
	}

	fbType := strings.TrimSpace(body.Type)
	switch fbType {
	case "broken-link", "recommend", "tool-bug", "other":
	default:
		fbType = "other"
	}

	var userID sql.NullInt64
	if uid, _, err := a.parseAuth(r); err == nil && uid > 0 {
		userID = sql.NullInt64{Int64: uid, Valid: true}
	}

	res, err := a.db.Exec(
		`INSERT INTO feedbacks (user_id, type, target_name, target_url, content, contact, page_url, ip)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		userID,
		fbType,
		truncateRunes(body.TargetName, 80),
		truncateRunes(body.TargetUrl, 200),
		content,
		truncateRunes(body.Contact, 80),
		truncateRunes(body.PageUrl, 200),
		ip,
	)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "保存反馈失败"})
		return
	}

	id, _ := res.LastInsertId()
	writeJSON(w, http.StatusCreated, map[string]any{"ok": true, "id": id})
}

func (a *App) handleGetFavorites(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	var raw string
	err := a.db.QueryRow(`SELECT site_ids FROM user_favorites WHERE user_id = ?`, userID).Scan(&raw)
	if errors.Is(err, sql.ErrNoRows) {
		writeJSON(w, http.StatusOK, map[string]any{"hasCloudData": false, "siteIds": []string{}})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "读取常用列表失败"})
		return
	}

	var ids []string
	if err := json.Unmarshal([]byte(raw), &ids); err != nil {
		ids = []string{}
	}
	writeJSON(w, http.StatusOK, map[string]any{"hasCloudData": true, "siteIds": ids})
}

func (a *App) handlePutFavorites(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	var body struct {
		SiteIDs []string `json:"siteIds"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "请求格式错误"})
		return
	}

	seen := make(map[string]struct{})
	cleaned := make([]string, 0, len(body.SiteIDs))
	for _, id := range body.SiteIDs {
		id = strings.TrimSpace(id)
		if id == "" || len(id) > 64 {
			continue
		}
		if _, exists := seen[id]; exists {
			continue
		}
		seen[id] = struct{}{}
		cleaned = append(cleaned, id)
		if len(cleaned) >= 50 {
			break
		}
	}

	encoded, _ := json.Marshal(cleaned)
	_, err := a.db.Exec(
		`INSERT INTO user_favorites (user_id, site_ids, updated_at)
		 VALUES (?, ?, CURRENT_TIMESTAMP)
		 ON CONFLICT(user_id) DO UPDATE SET site_ids = excluded.site_ids, updated_at = CURRENT_TIMESTAMP`,
		userID,
		string(encoded),
	)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "保存常用列表失败"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "siteIds": cleaned})
}
