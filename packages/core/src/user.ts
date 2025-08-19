// User business logic
import type { User } from '@/types';

export class UserService {
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validateName(name?: string): boolean {
    if (!name) return true; // Name is optional
    return name.length >= 1 && name.length <= 255;
  }

  static formatDisplayName(user: User): string {
    return user.name || user.email.split('@')[0]!;
  }

  static isValidUser(user: User): boolean {
    return this.validateEmail(user.email) && this.validateName(user.name) && user.id.length > 0;
  }
}
