import express from 'express';
import userService from '../service/functions.js';
import { createUserDTO, createUserPatchDTO, createLoginDTO, createDeleteDTO } from '../model/dto.js';

const router = express.Router();

// 공통 에러 핸들러
const handleError = (res, error) => {
  console.error('API Error:', error);
  
  if (error.message.includes('사용자명은') || 
      error.message.includes('비밀번호는') || 
      error.message.includes('이메일') ||
      error.message.includes('생년월일') ||
      error.message.includes('성별') ||
      error.message.includes('이름') ||
      error.message.includes('비밀번호 찾기')) {
    return res.status(400).json({ 
      ok: false, 
      error: { code: 'VALIDATION_ERROR', message: error.message } 
    });
  }
  
  if (error.message.includes('이미 사용 중인') || 
      error.message.includes('사용자를 찾을 수 없습니다') ||
      error.message.includes('비밀번호가 일치하지 않습니다')) {
    return res.status(409).json({ 
      ok: false, 
      error: { code: 'BUSINESS_ERROR', message: error.message } 
    });
  }
  
  return res.status(500).json({ 
    ok: false, 
    error: { code: 'INTERNAL_ERROR', message: '서버 내부 오류가 발생했습니다' } 
  });
};

// 10.1 중복 확인
router.get('/check-duplicate', async (req, res) => {
  try {
    const { username, email } = req.query;
    
    if (!username && !email) {
      return res.status(400).json({
        ok: false,
        error: { code: 'MISSING_PARAMS', message: '사용자명 또는 이메일을 제공해주세요' }
      });
    }
    
    const result = await userService.checkDuplicate({ username: username || '', email: email || '' });
    
    res.json({
      ok: true,
      data: result
    });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.2 회원가입
router.post('/register', async (req, res) => {
  try {
    const userDTO = createUserDTO(req.body);
    const result = await userService.register(userDTO);
    
    res.status(201).json({
      ok: true,
      data: result
    });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.3 로그인
router.post('/login', async (req, res) => {
  try {
    const loginDTO = createLoginDTO(req.body);
    const result = await userService.login(loginDTO);
    
    res.json({
      ok: true,
      data: result
    });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.4 개인정보 수정(패치)
router.patch('/me', async (req, res) => {
  try {
    const { id, ...patchData } = req.body;
    
    if (!id) {
      return res.status(400).json({
        ok: false,
        error: { code: 'MISSING_ID', message: '사용자 ID가 필요합니다' }
      });
    }
    
    const patch = createUserPatchDTO(patchData);
    const result = await userService.updateProfile(id, patch);
    
    res.json({
      ok: true,
      data: result
    });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.5 회원탈퇴
router.delete('/me', async (req, res) => {
  try {
    const deleteDTO = createDeleteDTO(req.body);
    const result = await userService.deleteAccount(deleteDTO.id, deleteDTO.confirm);
    
    res.json({
      ok: true,
      data: result
    });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.6 아이디 찾기 (이름+생년월일)
router.post('/recover/username', async (req, res) => {
  try {
    const { name, birthdate } = req.body;
    const usernames = await userService.findUsernamesByNameAndBirthdate({ name, birthdate });
    res.json({ ok: true, data: { usernames } });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.7 비밀번호 찾기 1단계: 질문 조회
router.post('/recover/password/question', async (req, res) => {
  try {
    const { username, name, birthdate } = req.body;
    const result = await userService.getPasswordQuestion({ username, name, birthdate });
    res.json({ ok: true, data: result });
  } catch (error) {
    handleError(res, error);
  }
});

// 10.8 비밀번호 찾기 2단계: 답 검증 및 비밀번호 재설정
router.post('/recover/password/reset', async (req, res) => {
  try {
    const { username, pw_answer, new_password } = req.body;
    const result = await userService.resetPasswordWithAnswer({ username, pw_answer, new_password });
    res.json({ ok: true, data: result });
  } catch (error) {
    handleError(res, error);
  }
});

export default router;