// The role values must match the "role" claim your backend puts in the JWT.
export const ROLES = {
  SUPER_ADMIN: "super_admin",
  SCHOOL_ADMIN: "college_admin",
  FACULTY: "teacher",
  STUDENT: "student",
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: "Super Administrator",
  [ROLES.SCHOOL_ADMIN]: "School Administrator",
  [ROLES.FACULTY]: "Faculty Member",
  [ROLES.STUDENT]: "Student",
};

// Where each role lands after signing in.
export const ROLE_HOME = {
  [ROLES.SUPER_ADMIN]: "/super-admin",
  [ROLES.SCHOOL_ADMIN]: "/school-admin",
  [ROLES.FACULTY]: "/faculty",
  [ROLES.STUDENT]: "/student",
};

export const getRoleHome = (role) => ROLE_HOME[role] || "/";