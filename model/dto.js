// 순수 데이터 클래스 - 의존성 없음
export class UserDTO {
  constructor({
    username,
    password, // 평문 (서비스에서 해시 처리)
    name,
    birthdate,
    address,
    email,
    gender = 'U',
    pw_question,
    pw_answer // 평문 (서비스에서 해시 처리)
  }) {
    this.username = username;
    this.password = password;
    this.name = name;
    this.birthdate = birthdate;
    this.address = address;
    this.email = email;
    this.gender = gender;
    this.pw_question = pw_question;
    this.pw_answer = pw_answer;
  }
}

// DTO 팩토리 함수들
export const createUserDTO = (data) => new UserDTO(data);

export const createUserPatchDTO = (data) => {
  const allowedFields = ['name', 'birthdate', 'address', 'email', 'gender', 'password', 'pw_question', 'pw_answer'];
  const patch = {};
  
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      patch[field] = data[field];
    }
  }
  
  return patch;
};

export const createLoginDTO = ({ idOrEmail, password }) => ({
  idOrEmail,
  password
});

export const createDeleteDTO = ({ id, confirm }) => ({
  id,
  confirm
});
