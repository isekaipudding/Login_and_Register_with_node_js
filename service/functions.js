import bcrypt from 'bcrypt';
import userDAO from '../repository/dao.js';
import { createUserDTO, createUserPatchDTO, createLoginDTO, createDeleteDTO } from '../model/dto.js';
const normalizeGender = (g) => {
    // 프로필 수정에서 ""(선택 안 함)은 "변경하지 않음"으로 취급
    if (g === undefined || g === '') return undefined;
  
    const v = String(g).trim().toUpperCase();
    if (!['M', 'F', 'U'].includes(v)) {
      throw new Error('성별은 M, F, U 중 하나여야 합니다');
    }
    return v;
  };

// YYYY-MM-DD 포맷으로 날짜 문자열 변환
const formatDateToYMD = (input) => {
  if (!input) return '';
  let d;
  if (input instanceof Date) {
    d = input;
  } else if (typeof input === 'string') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
    d = new Date(input);
  } else {
    d = new Date(input);
  }
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

class UserService {
  constructor() {
    this.bcryptRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
  }

  // 입력 검증 규칙
  validateUsername(username) {
    if (!username || username.length < 4 || username.length > 20) {
      throw new Error('사용자명은 4~20자여야 합니다');
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      throw new Error('사용자명은 영문, 숫자, 밑줄만 사용 가능합니다');
    }
  }

  validatePassword(password) {
    if (!password || password.length < 8 || password.length > 64) {
      throw new Error('비밀번호는 8~64자여야 합니다');
    }
    // 영문/숫자/특수문자 혼합 권장 (경고만)
    if (!/(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password)) {
      console.warn('비밀번호는 영문, 숫자, 특수문자를 혼합하는 것을 권장합니다');
    }
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      throw new Error('올바른 이메일 형식이 아닙니다');
    }
  }

  validateBirthdate(birthdate) {
    const date = new Date(birthdate);
    const today = new Date();
    
    if (isNaN(date.getTime())) {
      throw new Error('올바른 날짜 형식이 아닙니다 (YYYY-MM-DD)');
    }
    
    if (date >= today) {
      throw new Error('생년월일은 과거 날짜여야 합니다');
    }
  }

  validateGender(gender) {
    if (gender && !['M', 'F', 'U'].includes(String(gender).toUpperCase())) {
    throw new Error('성별은 M, F, U 중 하나여야 합니다');
    }
  }

  // 회원가입
  async register(dto) {
    try {
      // 성별 표준화 먼저
      const normalizedGender = normalizeGender(dto.gender);

      // 입력 검증
      this.validateUsername(dto.username);
      this.validatePassword(dto.password);
      this.validateEmail(dto.email);
      const birthYMD = formatDateToYMD(dto.birthdate);
      this.validateBirthdate(birthYMD);
      dto.birthdate = birthYMD;
      this.validateGender(normalizedGender);
      
      if (!dto.name || dto.name.trim().length === 0) {
        throw new Error('이름은 필수입니다');
      }
      
      if (!dto.pw_question || dto.pw_question.trim().length === 0) {
        throw new Error('비밀번호 찾기 질문은 필수입니다');
      }
      
      if (!dto.pw_answer || dto.pw_answer.trim().length === 0) {
        throw new Error('비밀번호 찾기 답변은 필수입니다');
      }

      // 중복 확인
      const duplicate = await this.checkDuplicate({ username: dto.username, email: dto.email });
      if (duplicate.usernameTaken) {
        throw new Error('이미 사용 중인 사용자명입니다');
      }
      if (duplicate.emailTaken) {
        throw new Error('이미 사용 중인 이메일입니다');
      }

      // 비밀번호와 답변 해시화
      const password_hash = await bcrypt.hash(dto.password, this.bcryptRounds);
      const pw_answer_hash = await bcrypt.hash(dto.pw_answer, this.bcryptRounds);

      // 혹시 DAO가 dto를 그대로 참조해도 안전하도록 덮어쓰기
      dto.gender = normalizedGender;

      // DB 저장
      const userData = {
        ...dto,
        password_hash,
        pw_answer_hash,
        gender: normalizedGender,
        address: dto.address ?? null
      };

      const result = await userDAO.createUser(userData);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // 로그인
  async login({ idOrEmail, password }) {
    try {
      if (!idOrEmail || !password) {
        throw new Error('사용자명/이메일과 비밀번호를 입력해주세요');
      }

      // 사용자 조회 (사용자명 또는 이메일로)
      let user = await userDAO.findByUsername(idOrEmail);
      if (!user) {
        user = await userDAO.findByEmail(idOrEmail);
      }
      
      if (!user) {
        throw new Error('사용자를 찾을 수 없습니다');
      }

      // 비밀번호 검증
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        throw new Error('비밀번호가 일치하지 않습니다');
      }

      // 로그인 후 프로필 프리필에 필요한 최소/필수 정보 반환 (민감정보 제외)
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        birthdate: formatDateToYMD(user.birthdate),
        address: user.address,
        gender: user.gender,
        pw_question: user.pw_question
      };
    } catch (error) {
      throw error;
    }
  }

  // 아이디 찾기: 이름 + 생년월일로 사용자명 목록 조회
  async findUsernamesByNameAndBirthdate({ name, birthdate }) {
    try {
      if (!name || !birthdate) {
        throw new Error('이름과 생년월일이 필요합니다');
      }
      const ymd = formatDateToYMD(birthdate);
      this.validateBirthdate(ymd);
      const rows = await userDAO.findByNameAndBirthdate(name, ymd);
      return rows.map(r => r.username);
    } catch (error) {
      throw error;
    }
  }

  // 비밀번호 찾기 1단계: 사용자명+이름+생년월일 확인 후 질문 반환
  async getPasswordQuestion({ username, name, birthdate }) {
    try {
      if (!username || !name || !birthdate) {
        throw new Error('사용자명, 이름, 생년월일이 필요합니다');
      }
      const ymd = formatDateToYMD(birthdate);
      this.validateBirthdate(ymd);
      const user = await userDAO.findByUsernameNameBirthdate(username, name, ymd);
      if (!user) {
        throw new Error('사용자를 찾을 수 없습니다');
      }
      return { username: user.username, pw_question: user.pw_question };
    } catch (error) {
      throw error;
    }
  }

  // 비밀번호 찾기 2단계: 질문 답 검증 후 새 비밀번호 설정
  async resetPasswordWithAnswer({ username, pw_answer, new_password }) {
    try {
      if (!username || !pw_answer || !new_password) {
        throw new Error('필수 값이 누락되었습니다');
      }
      this.validatePassword(new_password);
      const user = await userDAO.findByUsername(username);
      if (!user) {
        throw new Error('사용자를 찾을 수 없습니다');
      }
      const ok = await bcrypt.compare(pw_answer, user.pw_answer_hash);
      if (!ok) {
        throw new Error('비밀번호 찾기 답변이 일치하지 않습니다');
      }
      const password_hash = await bcrypt.hash(new_password, this.bcryptRounds);
      const updated = await userDAO.updatePasswordByUsername(username, password_hash);
      if (!updated) {
        throw new Error('비밀번호 변경에 실패했습니다');
      }
      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  // 프로필 업데이트
  async updateProfile(id, patch) {
    try {
      // 사용자 존재 확인
      const user = await userDAO.findById(id);
      if (!user) {
        throw new Error('사용자를 찾을 수 없습니다');
      }

      // 업데이트할 데이터 준비
      const updateData = {};

      // 각 필드 검증 및 처리
      if (patch.name !== undefined) {
        if (!patch.name || patch.name.trim().length === 0) {
          throw new Error('이름은 비워둘 수 없습니다');
        }
        updateData.name = patch.name;
      }

      if (patch.birthdate !== undefined) {
        const ymd = formatDateToYMD(patch.birthdate);
        this.validateBirthdate(ymd);
        updateData.birthdate = ymd;
      }

      if (patch.address !== undefined) {
        updateData.address = patch.address;
      }

      if (patch.email !== undefined) {
        this.validateEmail(patch.email);
        // 이메일 중복 확인 (자신 제외)
        const duplicate = await userDAO.checkDuplicate({ username: '', email: patch.email });
        if (duplicate.emailTaken && user.email !== patch.email) {
          throw new Error('이미 사용 중인 이메일입니다');
        }
        updateData.email = patch.email;
      }

      if (patch.gender !== undefined) {
        const g = normalizeGender(patch.gender);
        this.validateGender(g);
        updateData.gender = g;
      }

      if (patch.password !== undefined && patch.password !== '') {
        this.validatePassword(patch.password);
        updateData.password_hash = await bcrypt.hash(patch.password, this.bcryptRounds);
      }

      if (patch.pw_question !== undefined) {
        if (!patch.pw_question || patch.pw_question.trim().length === 0) {
          throw new Error('비밀번호 찾기 질문은 비워둘 수 없습니다');
        }
        updateData.pw_question = patch.pw_question;
      }

      if (patch.pw_answer !== undefined && patch.pw_answer.trim().length > 0) {
        updateData.pw_answer_hash = await bcrypt.hash(patch.pw_answer, this.bcryptRounds);
      }

      // 업데이트 실행
      const success = await userDAO.updateUserById(id, updateData);
      if (!success) {
        throw new Error('업데이트에 실패했습니다');
      }

      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  // 회원탈퇴
  async deleteAccount(id, confirm) {
    try {
      if (!confirm) {
        throw new Error('회원탈퇴를 확인해주세요');
      }

      // 사용자 존재 확인
      const user = await userDAO.findById(id);
      if (!user) {
        throw new Error('사용자를 찾을 수 없습니다');
      }

      // 삭제 실행
      const success = await userDAO.deleteUserById(id);
      if (!success) {
        throw new Error('회원탈퇴에 실패했습니다');
      }

      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  // 중복 확인
  async checkDuplicate({ username, email }) {
    try {
      return await userDAO.checkDuplicate({ username, email });
    } catch (error) {
      throw error;
    }
  }
}

export default new UserService();
