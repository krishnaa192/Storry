import { SetMetadata } from '@nestjs/common';

// Marks a route as not requiring admin auth, even though it lives under
// a controller that's globally guarded. Used sparingly - most public
// content lives in its own (unguarded) controllers instead.
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
