import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('login'); // login, register, profile
  // 뷰 전환을 로컬스토리지에 함께 저장하여 새로고침 유지
  const setViewPersist = (view) => {
    setCurrentView(view);
    try { localStorage.setItem('currentView', view); } catch (e) {}
  };

  // 초기 로드 시 로그인 상태/뷰 복원 및 프로필 프리필
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      const savedView = localStorage.getItem('currentView');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        setUser(u);
        if (savedView) {
          setCurrentView(savedView);
        }
        if (!savedView || savedView === 'profile') {
          setFormData({
            name: u.name || '',
            birthdate: u.birthdate || '',
            address: u.address || '',
            email: u.email || '',
            gender: u.gender || '',
            pw_question: u.pw_question || ''
          });
        }
      } else if (savedView) {
        setCurrentView(savedView);
      }
    } catch (e) {}
  }, []);

  const [formData, setFormData] = useState({});
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [recovery, setRecovery] = useState({ step: 'none' }); // none | findId | findPw1 | findPw2

  // 비밀번호 찾기 질문 옵션
  const passwordQuestionOptions = [
    '가장 기억에 남는 선생님의 이름은?',
    '첫 반려동물의 이름은?',
    '어릴 적 살던 동네 이름은?',
    '가장 좋아하는 음식은?',
    '졸업한 초등학교 이름은?',
    '대학교 주 전공은?',
    '가장 친한 친구의 이름은?'
  ];

  // 생년월일 선택 헬퍼
  const pad2 = (n) => String(n).padStart(2, '0');
  const daysInMonth = (year, month) => {
    const y = parseInt(year, 10);
    const m = parseInt(month, 10);
    if (!y || !m) return 31;
    return new Date(y, m, 0).getDate();
  };
  const parseBirthdate = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') return { year: '', month: '', day: '' };
    const parts = dateStr.split('-');
    if (parts.length !== 3) return { year: '', month: '', day: '' };
    return { year: parts[0], month: parts[1], day: parts[2] };
  };
  const yearOptions = (() => {
    const currentYear = new Date().getFullYear();
    const startYear = 1900;
    const years = [];
    for (let y = currentYear; y >= startYear; y--) years.push(String(y));
    return years;
  })();
  const monthOptions = Array.from({ length: 12 }, (_, i) => pad2(i + 1));

  const handleBirthSelectChange = (e) => {
    const { name, value } = e.target; // name: birthYear | birthMonth | birthDay
    setFormData((prev) => {
      const parsed = parseBirthdate(prev.birthdate || '');
      const birthYear = name === 'birthYear' ? value : (prev.birthYear || parsed.year || '');
      const birthMonth = name === 'birthMonth' ? value : (prev.birthMonth || parsed.month || '');
      let birthDay = name === 'birthDay' ? value : (prev.birthDay || parsed.day || '');

      const maxDay = daysInMonth(birthYear, birthMonth);
      if (birthDay && parseInt(birthDay, 10) > maxDay) {
        birthDay = pad2(maxDay);
      }

      const complete = birthYear && birthMonth && birthDay;
      const birthdate = complete ? `${birthYear}-${pad2(birthMonth)}-${pad2(birthDay)}` : '';

      return { ...prev, birthYear, birthMonth, birthDay, birthdate };
    });
  };

  // API 호출 함수들
  const apiCall = async (endpoint, method = 'GET', data = null) => {
    try {
      const res = await fetch(`/api/users/${endpoint}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined
      });
  
      const ct = res.headers.get('content-type') || '';
      const body = ct.includes('application/json') ? await res.json() : await res.text();
  
      // 서버가 {ok:false,...}로 주는 경우 및 HTTP 에러 모두 처리
      const isOkBody = typeof body === 'object' && body && body.ok !== undefined ? body.ok : res.ok;
  
      if (!isOkBody) {
        const msg =
          (typeof body === 'object' && body?.error?.message) ||
          (typeof body === 'object' && body?.message) ||
          (typeof body === 'string' ? body : '') ||
          res.statusText ||
          '서버 오류';
        throw new Error(msg);
      }
  
      return (typeof body === 'object' && body?.data !== undefined) ? body.data : body;
    } catch (error) {
      setMessage(`오류: ${error.message}`);
      throw error;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const result = await apiCall('login', 'POST', {
        idOrEmail: formData.idOrEmail,
        password: formData.password
      });
      
      setUser(result);
      // 프로필 폼 프리필 (비밀번호는 비움)
      setFormData({
        name: result.name || '',
        birthdate: result.birthdate || '',
        address: result.address || '',
        email: result.email || '',
        gender: result.gender || '',
        pw_question: result.pw_question || ''
      });
      try { localStorage.setItem('user', JSON.stringify(result)); } catch (e) {}
      setViewPersist('profile');
      setMessage('로그인 성공!');
    } catch (error) {
      // 에러는 이미 apiCall에서 처리됨
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const result = await apiCall('register', 'POST', formData);
      setMessage('회원가입 성공! 로그인해주세요.');
      setCurrentView('login');
      setFormData({});
    } catch (error) {
      // 에러는 이미 apiCall에서 처리됨
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await apiCall('me', 'PATCH', { id: user.id, ...formData });
      // 로컬 사용자 상태 업데이트 (서버 재조회 없이 클라이언트 반영)
      const updatedUser = {
        ...user,
        name: formData.name ?? user.name,
        birthdate: formData.birthdate ?? user.birthdate,
        address: formData.address ?? user.address,
        email: formData.email ?? user.email,
        gender: formData.gender ?? user.gender,
        pw_question: formData.pw_question ?? user.pw_question
      };
      setUser(updatedUser);
      try { localStorage.setItem('user', JSON.stringify(updatedUser)); } catch (e) {}
      // 민감 값만 비우기
      setFormData(prev => ({
        ...prev,
        password: '',
        pw_answer: ''
      }));
      setMessage('프로필 업데이트 성공!');
    } catch (error) {
      // 에러는 이미 apiCall에서 처리됨
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!formData.confirm) {
      setMessage('회원탈퇴 확인을 체크해주세요.');
      return;
    }
    const sure = window.confirm('정말로 탈퇴하겠습니까? 탈퇴하면 복구할 수 없습니다.');
    if (!sure) return;
    
    try {
      await apiCall('me', 'DELETE', { id: user.id, confirm: true });
      window.alert('회원탈퇴 되었습니다. 그 동안 저희 사이트를 이용해주셔서 감사합니다.');
      setMessage('회원탈퇴 완료');
      setUser(null);
      try { localStorage.removeItem('user'); } catch (e) {}
      setViewPersist('login');
      setFormData({});
    } catch (error) {
      // 에러는 이미 apiCall에서 처리됨
    }
  };

  const handleLogout = () => {
    setUser(null);
    try { localStorage.removeItem('user'); } catch (e) {}
    setViewPersist('login');
    setMessage('로그아웃되었습니다.');
  };

  // 아이디/비밀번호 찾기 핸들러
  const handleFindId = async (e) => {
    e.preventDefault();
    try {
      const data = await apiCall('recover/username', 'POST', {
        name: formData.name,
        birthdate: formData.birthdate
      });
      const usernames = data.usernames || [];
      if (usernames.length === 0) {
        setMessage('일치하는 계정을 찾지 못했습니다.');
      } else {
        setMessage(`찾은 아이디: ${usernames.join(', ')}`);
      }
    } catch (error) {}
  };

  const handleFindPwStep1 = async (e) => {
    e.preventDefault();
    try {
      const data = await apiCall('recover/password/question', 'POST', {
        username: formData.username,
        name: formData.name,
        birthdate: formData.birthdate
      });
      setRecovery({ step: 'findPw2', username: data.username, question: data.pw_question });
      setMessage('비밀번호 질문을 확인하고 답을 입력해주세요.');
    } catch (error) {}
  };

  const handleFindPwStep2 = async (e) => {
    e.preventDefault();
    if (formData.new_password !== formData.new_password_confirm) {
      setMessage('새 비밀번호와 확인이 일치하지 않습니다.');
      return;
    }
    try {
      await apiCall('recover/password/reset', 'POST', {
        username: recovery.username,
        pw_answer: formData.pw_answer,
        new_password: formData.new_password
      });
      setMessage('비밀번호가 재설정되었습니다. 새 비밀번호로 로그인해주세요.');
      setRecovery({ step: 'none' });
      setFormData({});
    } catch (error) {}
  };

  return (
    <div className="app">
      <header>
        <h1>Login and Register System</h1>
        {message && <div className="message">{message}</div>}
      </header>

      <nav>
        {!user && <button onClick={() => setViewPersist('login')}>로그인</button>}
        {!user && <button onClick={() => setViewPersist('register')}>회원가입</button>}
        {user && <button onClick={() => setViewPersist('profile')}>프로필</button>}
        {user && <button onClick={handleLogout}>로그아웃</button>}
      </nav>

      <main>
        {currentView === 'login' && !user && (
          <form onSubmit={handleLogin} className="form">
            <h2>로그인</h2>
            <input
              type="text"
              name="idOrEmail"
              placeholder="사용자명 또는 이메일"
              value={formData.idOrEmail || ''}
              onChange={handleInputChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="비밀번호"
              value={formData.password || ''}
              onChange={handleInputChange}
              required
            />
            <button type="submit">로그인</button>
            <div className="row">
              <button type="button" onClick={() => { setRecovery({ step: 'findId' }); setMessage(''); }}>아이디 찾기</button>
              <button type="button" onClick={() => { setRecovery({ step: 'findPw1' }); setMessage(''); }}>비밀번호 찾기</button>
            </div>
          </form>
        )}

        {currentView === 'login' && !user && recovery.step === 'findId' && (
          <form onSubmit={handleFindId} className="form">
            <h3>아이디 찾기</h3>
            <input
              type="text"
              name="name"
              placeholder="이름"
              value={formData.name || ''}
              onChange={handleInputChange}
              required
            />
            <div className="dob-group">
              <select
                name="birthYear"
                value={formData.birthYear || parseBirthdate(formData.birthdate || '').year || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">출생 연도</option>
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}년</option>
                ))}
              </select>
              <select
                name="birthMonth"
                value={formData.birthMonth || parseBirthdate(formData.birthdate || '').month || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">월</option>
                {monthOptions.map(m => (
                  <option key={m} value={m}>{parseInt(m,10)}월</option>
                ))}
              </select>
              <select
                name="birthDay"
                value={formData.birthDay || parseBirthdate(formData.birthdate || '').day || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">일</option>
                {Array.from({ length: daysInMonth(
                  formData.birthYear || parseBirthdate(formData.birthdate || '').year || 2000,
                  formData.birthMonth || parseBirthdate(formData.birthdate || '').month || 1
                ) }, (_, i) => pad2(i + 1)).map(d => (
                  <option key={d} value={d}>{parseInt(d,10)}일</option>
                ))}
              </select>
            </div>
            <button type="submit">아이디 찾기</button>
          </form>
        )}

        {currentView === 'login' && !user && recovery.step === 'findPw1' && (
          <form onSubmit={handleFindPwStep1} className="form">
            <h3>비밀번호 찾기</h3>
            <input
              type="text"
              name="username"
              placeholder="사용자명"
              value={formData.username || ''}
              onChange={handleInputChange}
              required
            />
            <input
              type="text"
              name="name"
              placeholder="이름"
              value={formData.name || ''}
              onChange={handleInputChange}
              required
            />
            <div className="dob-group">
              <select
                name="birthYear"
                value={formData.birthYear || parseBirthdate(formData.birthdate || '').year || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">출생 연도</option>
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}년</option>
                ))}
              </select>
              <select
                name="birthMonth"
                value={formData.birthMonth || parseBirthdate(formData.birthdate || '').month || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">월</option>
                {monthOptions.map(m => (
                  <option key={m} value={m}>{parseInt(m,10)}월</option>
                ))}
              </select>
              <select
                name="birthDay"
                value={formData.birthDay || parseBirthdate(formData.birthdate || '').day || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">일</option>
                {Array.from({ length: daysInMonth(
                  formData.birthYear || parseBirthdate(formData.birthdate || '').year || 2000,
                  formData.birthMonth || parseBirthdate(formData.birthdate || '').month || 1
                ) }, (_, i) => pad2(i + 1)).map(d => (
                  <option key={d} value={d}>{parseInt(d,10)}일</option>
                ))}
              </select>
            </div>
            <button type="submit">질문 확인</button>
          </form>
        )}

        {currentView === 'login' && !user && recovery.step === 'findPw2' && (
          <form onSubmit={handleFindPwStep2} className="form">
            <h3>비밀번호 재설정</h3>
            <div className="field-readonly">질문: {recovery.question}</div>
            <input
              type="text"
              name="pw_answer"
              placeholder="비밀번호 질문 답변"
              value={formData.pw_answer || ''}
              onChange={handleInputChange}
              required
            />
            <input
              type="password"
              name="new_password"
              placeholder="새 비밀번호"
              value={formData.new_password || ''}
              onChange={handleInputChange}
              required
            />
            <input
              type="password"
              name="new_password_confirm"
              placeholder="새 비밀번호 확인"
              value={formData.new_password_confirm || ''}
              onChange={handleInputChange}
              required
            />
            <button type="submit">비밀번호 재설정</button>
          </form>
        )}

        {currentView === 'register' && (
          <form onSubmit={handleRegister} className="form">
            <h2>회원가입</h2>
            <input
              type="text"
              name="username"
              placeholder="사용자명 (4-20자, 영문/숫자/밑줄)"
              value={formData.username || ''}
              onChange={handleInputChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="비밀번호 (8-64자)"
              value={formData.password || ''}
              onChange={handleInputChange}
              required
            />
            <input
              type="text"
              name="name"
              placeholder="이름"
              value={formData.name || ''}
              onChange={handleInputChange}
              required
            />
            <div className="dob-group">
              <select
                name="birthYear"
                value={formData.birthYear || parseBirthdate(formData.birthdate || '').year || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">출생 연도</option>
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}년</option>
                ))}
              </select>
              <select
                name="birthMonth"
                value={formData.birthMonth || parseBirthdate(formData.birthdate || '').month || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">월</option>
                {monthOptions.map(m => (
                  <option key={m} value={m}>{parseInt(m,10)}월</option>
                ))}
              </select>
              <select
                name="birthDay"
                value={formData.birthDay || parseBirthdate(formData.birthdate || '').day || ''}
                onChange={handleBirthSelectChange}
                required
              >
                <option value="">일</option>
                {Array.from({ length: daysInMonth(
                  formData.birthYear || parseBirthdate(formData.birthdate || '').year || 2000,
                  formData.birthMonth || parseBirthdate(formData.birthdate || '').month || 1
                ) }, (_, i) => pad2(i + 1)).map(d => (
                  <option key={d} value={d}>{parseInt(d,10)}일</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              name="address"
              placeholder="주소 (선택)"
              value={formData.address || ''}
              onChange={handleInputChange}
            />
            <input
              type="email"
              name="email"
              placeholder="이메일"
              value={formData.email || ''}
              onChange={handleInputChange}
              required
            />
            <select
              name="gender"
              value={formData.gender || 'U'}
              onChange={handleInputChange}
            >
              <option value="U">성별 선택</option>
              <option value="M">남성</option>
              <option value="F">여성</option>
            </select>
            <select
              name="pw_question"
              value={formData.pw_question || ''}
              onChange={handleInputChange}
              required
            >
              <option value="">비밀번호 찾기 질문 선택</option>
              {passwordQuestionOptions.map(q => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
            <input
              type="text"
              name="pw_answer"
              placeholder="비밀번호 찾기 답변"
              value={formData.pw_answer || ''}
              onChange={handleInputChange}
              required
            />
            <button type="submit">회원가입</button>
          </form>
        )}

        {currentView === 'profile' && user && (
          <div className="profile">
            <h2>프로필 관리</h2>
            <div className="user-info">
              <p><strong>ID:</strong> {user.id}</p>
              <p><strong>사용자명:</strong> {user.username}</p>
              <p><strong>이메일:</strong> {user.email}</p>
            </div>

            <form onSubmit={handleUpdateProfile} className="form">
              <h3>정보 수정</h3>
              <input
                type="text"
                name="username"
                value={user.username}
                readOnly
              />
              <input
                type="text"
                name="name"
                placeholder="이름"
                value={formData.name || ''}
                onChange={handleInputChange}
              />
              <div className="dob-group">
                <select
                  name="birthYear"
                  value={formData.birthYear || parseBirthdate(formData.birthdate || '').year || ''}
                  onChange={handleBirthSelectChange}
                >
                  <option value="">출생 연도</option>
                  {yearOptions.map(y => (
                    <option key={y} value={y}>{y}년</option>
                  ))}
                </select>
                <select
                  name="birthMonth"
                  value={formData.birthMonth || parseBirthdate(formData.birthdate || '').month || ''}
                  onChange={handleBirthSelectChange}
                >
                  <option value="">월</option>
                  {monthOptions.map(m => (
                    <option key={m} value={m}>{parseInt(m,10)}월</option>
                  ))}
                </select>
                <select
                  name="birthDay"
                  value={formData.birthDay || parseBirthdate(formData.birthdate || '').day || ''}
                  onChange={handleBirthSelectChange}
                >
                  <option value="">일</option>
                  {Array.from({ length: daysInMonth(
                    formData.birthYear || parseBirthdate(formData.birthdate || '').year || 2000,
                    formData.birthMonth || parseBirthdate(formData.birthdate || '').month || 1
                  ) }, (_, i) => pad2(i + 1)).map(d => (
                    <option key={d} value={d}>{parseInt(d,10)}일</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                name="address"
                placeholder="주소"
                value={formData.address || ''}
                onChange={handleInputChange}
              />
              <input
                type="email"
                name="email"
                placeholder="이메일"
                value={formData.email || ''}
                onChange={handleInputChange}
              />
              <select
                name="gender"
                value={formData.gender || ''}
                onChange={handleInputChange}
              >
                <option value="">성별 선택</option>
                <option value="M">남성</option>
                <option value="F">여성</option>
                <option value="U">선택안함</option>
              </select>
              <input
                type="password"
                name="password"
                placeholder="새 비밀번호 (변경시에만)"
                value={formData.password || ''}
                onChange={handleInputChange}
              />
              <select
                name="pw_question"
                value={formData.pw_question || ''}
                onChange={handleInputChange}
              >
                <option value="">비밀번호 찾기 질문 선택</option>
                {passwordQuestionOptions.map(q => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
              <input
                type="text"
                name="pw_answer"
                placeholder="비밀번호 찾기 답변 (저장된 값은 보이지 않습니다)"
                value={formData.pw_answer || ''}
                onChange={handleInputChange}
              />
              <button type="submit">정보 수정</button>
            </form>

            <form onSubmit={handleDeleteAccount} className="form">
              <h3>회원탈퇴</h3>
              <label>
                <input
                  type="checkbox"
                  name="confirm"
                  checked={formData.confirm || false}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirm: e.target.checked }))}
                />
                회원탈퇴를 확인합니다
              </label>
              <button type="submit" className="danger">회원탈퇴</button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
