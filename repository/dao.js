import pool from '../db/connectDB.js';

class UserDAO {
  // 사용자 생성
  async createUser(user) {
    const {
        username, password_hash, name, birthdate,
        address = null, email, gender, pw_question, pw_answer_hash
      } = user;
      
      const gRaw = gender ?? 'U';
      const g = String(gRaw).trim().toUpperCase(); // 'M' | 'F' | 'U'
      // 만약 DB가 TINYINT라면: const map = { U:0, M:1, F:2 }; const g = map[String(gRaw).trim().toUpperCase()] ?? 0;
      
      console.log('[DAO.createUser] genderRaw=', gRaw, 'normalized=', g);
      
      const sql = `
        INSERT INTO users
        (username, password_hash, name, birthdate, address, email, gender, pw_question, pw_answer_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        username, password_hash, name, birthdate,
        address ?? null, email, g, pw_question, pw_answer_hash
      ];
      await pool.execute(sql, params);
  }

  // 이하 동일
  async findByUsername(username) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
  }
  async findByNameAndBirthdate(name, birthdate) {
    const [rows] = await pool.execute('SELECT username FROM users WHERE name = ? AND birthdate = ?', [name, birthdate]);
    return rows;
  }
  async findByEmail(email) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }
  async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  }
  async findByUsernameNameBirthdate(username, name, birthdate) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ? AND name = ? AND birthdate = ?', [username, name, birthdate]);
    return rows[0] || null;
  }
  async checkDuplicate({ username, email }) {
    const sql = `
      SELECT 
        COUNT(CASE WHEN username = ? THEN 1 END) AS username_count,
        COUNT(CASE WHEN email = ? THEN 1 END)    AS email_count
      FROM users
    `;
    const [rows] = await pool.execute(sql, [username, email]);
    return {
      usernameTaken: rows[0].username_count > 0,
      emailTaken: rows[0].email_count > 0
    };
  }
  async updateUserById(id, patch) {
    const allowed = ['name', 'birthdate', 'address', 'email', 'gender', 'password_hash', 'pw_question', 'pw_answer_hash'];
    const sets = [];
    const vals = [];
    for (const [k, v] of Object.entries(patch)) {
      if (allowed.includes(k) && v !== undefined) {
        sets.push(`${k} = ?`);
        vals.push(v);
      }
    }
    if (!sets.length) return false;
    vals.push(id);
    const [result] = await pool.execute(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, vals);
    return result.affectedRows > 0;
  }
  async deleteUserById(id) {
    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
  async updatePasswordByUsername(username, password_hash) {
    const [result] = await pool.execute('UPDATE users SET password_hash = ? WHERE username = ?', [password_hash, username]);
    return result.affectedRows > 0;
  }
}

export default new UserDAO();
