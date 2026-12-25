import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthUser } from './current-user.js';
import { Role } from './enums.js';

// @Roles(Role.FORMATEUR) colle une étiquette sur la route...
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);

// ...et RolesGuard lit cette étiquette. Il passe toujours après JwtAuthGuard.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(
      'roles',
      [ctx.getHandler(), ctx.getClass()],
    );
    if (!roles) return true;
    const { user } = ctx.switchToHttp().getRequest<{ user: AuthUser }>();
    return roles.includes(user.role); // false => 403
  }
}
