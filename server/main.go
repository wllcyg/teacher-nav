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
	mux.HandleFunc("GET /api/auth/captcha", app.handleCaptcha)
	mux.HandleFunc("POST /api/auth/register", app.handleRegister)
	mux.HandleFunc("POST /api/auth/login", app.handleLogin)
	mux.HandleFunc("GET /api/auth/me", app.requireAuth(app.handleMe))
	mux.HandleFunc("GET /api/classes", app.requireAuth(app.handleGetClasses))
	mux.HandleFunc("PUT /api/classes", app.requireAuth(app.handlePutClasses))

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
	_, err := db.Exec(`
		PRAGMA journal_mode=WAL;
		CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			username TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		);
		CREATE TABLE IF NOT EXISTS classes (
			user_id INTEGER PRIMARY KEY,
			data_json TEXT NOT NULL,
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
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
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

func (a *App) handleGetClasses(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	var dataJSON string
	err := a.db.QueryRow("SELECT data_json FROM classes WHERE user_id = ?", userID).Scan(&dataJSON)
	if errors.Is(err, sql.ErrNoRows) {
		writeJSON(w, http.StatusOK, map[string]any{"classes": []any{}})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "读取班级失败"})
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte(`{"classes":` + dataJSON + `}`))
}

func (a *App) handlePutClasses(w http.ResponseWriter, r *http.Request, userID int64, _ string) {
	var body struct {
		Classes json.RawMessage `json:"classes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || len(body.Classes) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "班级数据格式错误"})
		return
	}

	_, err := a.db.Exec(`
		INSERT INTO classes (user_id, data_json, updated_at)
		VALUES (?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT(user_id) DO UPDATE SET
			data_json = excluded.data_json,
			updated_at = CURRENT_TIMESTAMP
	`, userID, string(body.Classes))
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "保存班级失败"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}
