export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phone.length >= 10 && phoneRegex.test(phone);
};

export const validateISBN = (isbn: string): boolean => {
  const cleanISBN = isbn.replace(/[-\s]/g, '');
  return cleanISBN.length === 10 || cleanISBN.length === 13;
};

export const validateYear = (year: number): boolean => {
  const currentYear = new Date().getFullYear();
  return year >= 1000 && year <= currentYear;
};

export const validateRequired = (value: string): boolean => {
  return value.trim().length > 0;
};

export const validatePositiveNumber = (value: number): boolean => {
  return value > 0 && Number.isInteger(value);
};

export interface ValidationError {
  field: string;
  message: string;
}

export const validateReaderData = (data: {
  full_name: string;
  email?: string;
  phone?: string;
}): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!validateRequired(data.full_name)) {
    errors.push({ field: 'full_name', message: 'Полное имя обязательно' });
  }

  if (data.email && !validateEmail(data.email)) {
    errors.push({ field: 'email', message: 'Неверный формат email' });
  }

  if (data.phone && !validatePhone(data.phone)) {
    errors.push({ field: 'phone', message: 'Неверный формат телефона' });
  }

  return errors;
};

export const validateBookData = (data: {
  title: string;
  author: string;
  isbn?: string;
  publication_year?: number;
  total_copies: number;
}): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!validateRequired(data.title)) {
    errors.push({ field: 'title', message: 'Название книги обязательно' });
  }

  if (!validateRequired(data.author)) {
    errors.push({ field: 'author', message: 'Автор обязателен' });
  }

  if (data.isbn && !validateISBN(data.isbn)) {
    errors.push({ field: 'isbn', message: 'Неверный формат ISBN' });
  }

  if (data.publication_year && !validateYear(data.publication_year)) {
    errors.push({ field: 'publication_year', message: 'Неверный год публикации' });
  }

  if (!validatePositiveNumber(data.total_copies)) {
    errors.push({ field: 'total_copies', message: 'Количество копий должно быть положительным числом' });
  }

  return errors;
};
