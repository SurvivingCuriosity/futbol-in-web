import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

// Link/router que añaden solos el prefijo de idioma; usePathname lo devuelve sin él.
export const { Link, redirect, permanentRedirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
