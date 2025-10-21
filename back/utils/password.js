import bcrypt from 'bcryptjs';

class PasswordUtils {
	static comparePasswords = async (password, hashedPassword) => {
		const valid = await bcrypt.compare(password, hashedPassword);

		if (valid) return true;

		const err = new Error('Invalid username or password');
		err.status = 401;
		throw err;
	}

	static hashPassword = async (password) => {
		return await bcrypt.hash(password, 12); // увеличили до 12 раундов для лучшей безопасности
	}

	static validatePassword = (password) => {
		// Минимум 6 символов, хотя бы одна буква и одна цифра
		const minLength = 6;
		const hasLetter = /[a-zA-Z]/.test(password);
		const hasNumber = /\d/.test(password);

		if (password.length < minLength) {
			throw new Error(`Password must be at least ${minLength} characters long`);
		}

		if (!hasLetter || !hasNumber) {
			throw new Error('Password must contain at least one letter and one number');
		}

		return true;
	}
}

export default PasswordUtils;
