// api/progress.js
// Dùng với Vercel KV (Upstash Redis) - Hỗ trợ Đăng ký/Đăng nhập MSSV + Mật khẩu (SHA-256) và Admin
import { kv } from '@vercel/kv';
import crypto from 'crypto';

const hashPassword = (pw) => crypto.createHash('sha256').update(String(pw)).digest('hex');
const ADMIN_KEY = process.env.ADMIN_SECRET || 'SEEIU_ADMIN_2024';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = req.query.action || body.action || '';
    const studentId = String(req.query.studentId || body.studentId || '').trim().toUpperCase();

    // =========================================================================
    // 1. ADMIN ENDPOINTS (Xem danh sách/thống kê & Reset mật khẩu)
    // =========================================================================
    if (action === 'admin_stats' || action === 'admin_reset_password') {
      const providedAdminKey = String(req.query.adminKey || body.adminKey || '');
      if (providedAdminKey !== ADMIN_KEY) {
        return res.status(403).json({ ok: false, error: 'Sai mã quản trị (Admin Key).' });
      }

      if (action === 'admin_stats') {
        const users = (await kv.smembers('see_iu:users')) || [];
        return res.status(200).json({ ok: true, totalUsers: users.length, users: users.sort() });
      }

      if (action === 'admin_reset_password') {
        const newPassword = String(body.newPassword || '').trim();
        if (!studentId || newPassword.length < 4) {
          return res.status(400).json({ ok: false, error: 'Cần MSSV và mật khẩu mới (>= 4 ký tự).' });
        }
        const authKey = `see_iu:auth:${studentId}`;
        const existingAuth = await kv.get(authKey);
        if (!existingAuth) {
          return res.status(404).json({ ok: false, error: `Chưa tìm thấy tài khoản MSSV ${studentId}.` });
        }
        await kv.set(authKey, { ...existingAuth, passwordHash: hashPassword(newPassword), resetAt: new Date().toISOString() });
        return res.status(200).json({ ok: true, message: `Đã reset mật khẩu cho ${studentId}.` });
      }
    }

    // =========================================================================
    // 2. REGISTER (Tự đăng ký tài khoản lần đầu)
    // =========================================================================
    if (req.method === 'POST' && action === 'register') {
      const password = String(body.password || '');
      if (!studentId || password.length < 4) {
        return res.status(400).json({ ok: false, error: 'MSSV không được trống và mật khẩu tối thiểu 4 ký tự.' });
      }
      const authKey = `see_iu:auth:${studentId}`;
      const existing = await kv.get(authKey);
      if (existing) {
        return res.status(409).json({ ok: false, error: `MSSV ${studentId} đã được đăng ký. Vui lòng chọn Đăng nhập.` });
      }
      await kv.set(authKey, {
        studentId,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString()
      });
      await kv.sadd('see_iu:users', studentId);

      // Lưu tiến độ khởi tạo nếu client gửi kèm
      const dataKey = `see_iu:data:${studentId}`;
      if (body.data) {
        await kv.set(dataKey, body.data);
      }
      return res.status(200).json({ ok: true, message: 'Đăng ký thành công!', data: body.data || null });
    }

    // =========================================================================
    // 3. LOGIN (Đăng nhập & trả về dữ liệu tiến độ)
    // =========================================================================
    if (req.method === 'POST' && action === 'login') {
      const password = String(body.password || '');
      if (!studentId || !password) {
        return res.status(400).json({ ok: false, error: 'Vui lòng nhập đầy đủ MSSV và mật khẩu.' });
      }
      const authKey = `see_iu:auth:${studentId}`;
      const auth = await kv.get(authKey);
      if (!auth) {
        return res.status(404).json({ ok: false, error: `MSSV ${studentId} chưa có tài khoản. Hãy bấm tab Đăng ký.` });
      }
      if (auth.passwordHash !== hashPassword(password)) {
        return res.status(401).json({ ok: false, error: 'Mật khẩu không chính xác.' });
      }
      const data = await kv.get(`see_iu:data:${studentId}`);
      return res.status(200).json({ ok: true, data: data || null });
    }

    // =========================================================================
    // 4. SAVE PROGRESS (POST có kiểm tra mật khẩu)
    // =========================================================================
    if (req.method === 'POST' && (action === 'save' || !action)) {
      const password = String(body.password || '');
      if (!studentId || !password) {
        return res.status(400).json({ ok: false, error: 'Thiếu MSSV hoặc mật khẩu để xác thực khi lưu.' });
      }
      const auth = await kv.get(`see_iu:auth:${studentId}`);
      if (!auth || auth.passwordHash !== hashPassword(password)) {
        return res.status(401).json({ ok: false, error: 'Xác thực thất bại. Vui lòng đăng nhập lại.' });
      }
      await kv.set(`see_iu:data:${studentId}`, body.data || body);
      return res.status(200).json({ ok: true });
    }

    // =========================================================================
    // 5. FORGOT PASSWORD VIA EMAIL OTP (Gửi mã 6 số về <MSSV>@student.hcmiu.edu.vn)
    // =========================================================================
    if (req.method === 'POST' && action === 'request_reset') {
      if (!studentId) {
        return res.status(400).json({ ok: false, error: 'Vui lòng nhập MSSV.' });
      }
      const auth = await kv.get(`see_iu:auth:${studentId}`);
      if (!auth) {
        return res.status(404).json({ ok: false, error: `MSSV ${studentId} chưa đăng ký tài khoản.` });
      }

      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const email = `${studentId.toLowerCase()}@student.hcmiu.edu.vn`;

      // Lưu OTP trên Vercel KV với thời hạn 10 phút (600 giây)
      await kv.set(`see_iu:otp:${studentId}`, { otp, email }, { ex: 600 });

      const resendKey = process.env.RESEND_API_KEY;
      if (resendKey) {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'SEE-IU Planner <onboarding@resend.dev>',
            to: [email],
            subject: `[SEE-IU Planner] Mã OTP đặt lại mật khẩu (${otp})`,
            html: `<div style="font-family:sans-serif;line-height:1.6;">
              <h2>Đặt lại mật khẩu SEE-IU Curriculum Planner</h2>
              <p>Mã OTP của MSSV <strong>${studentId}</strong> là:</p>
              <div style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#1e3a8a;margin:12px 0;">${otp}</div>
              <p>Mã này có hiệu lực trong <strong>10 phút</strong>. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
            </div>`
          })
        });
        if (!emailRes.ok) {
          const errText = await emailRes.text();
          return res.status(500).json({ ok: false, error: `Không gửi được email OTP: ${errText}` });
        }
        return res.status(200).json({ ok: true, message: `Đã gửi mã OTP 6 số về ${email}. Hãy kiểm tra hộp thư (cả Spam).` });
      }

      // Chế độ dự phòng khi chưa cấu hình RESEND_API_KEY
      return res.status(500).json({ ok: false, error: 'Chưa cấu hình RESEND_API_KEY trên Vercel để gửi email tự động.' });
    }

    if (req.method === 'POST' && action === 'confirm_reset') {
      const otp = String(body.otp || '').trim();
      const newPassword = String(body.newPassword || '').trim();
      if (!studentId || !otp || newPassword.length < 4) {
        return res.status(400).json({ ok: false, error: 'Vui lòng nhập đầy đủ MSSV, mã OTP và mật khẩu mới (>= 4 ký tự).' });
      }
      const otpRecord = await kv.get(`see_iu:otp:${studentId}`);
      if (!otpRecord || String(otpRecord.otp) !== otp) {
        return res.status(400).json({ ok: false, error: 'Mã OTP không đúng hoặc đã hết hạn (10 phút).' });
      }
      const authKey = `see_iu:auth:${studentId}`;
      const existingAuth = await kv.get(authKey);
      if (!existingAuth) {
        return res.status(404).json({ ok: false, error: `Không tìm thấy tài khoản ${studentId}.` });
      }
      await kv.set(authKey, { ...existingAuth, passwordHash: hashPassword(newPassword), resetAt: new Date().toISOString() });
      await kv.del(`see_iu:otp:${studentId}`);
      return res.status(200).json({ ok: true, message: `Đặt lại mật khẩu thành công cho ${studentId}! Bạn có thể đăng nhập ngay.` });
    }

    return res.status(405).json({ ok: false, error: 'Method or action not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}