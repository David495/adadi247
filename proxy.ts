import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function isMaintenancePeriod() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const date = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const today = `${date.year}-${date.month}-${date.day}`;

  return today >= "2027-01-01" && today <= "2027-01-04";
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (isMaintenancePeriod()) {
    if (pathname === "/maintenance") {
      return NextResponse.next();
    }

    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        {
          error: "ADADI is temporarily unavailable for scheduled maintenance.",
          maintenance: true,
          resumes: "2027-01-05",
        },
        {
          status: 503,
          headers: { "Retry-After": "86400" },
        }
      );
    }

    const maintenanceUrl = request.nextUrl.clone();
    maintenanceUrl.pathname = "/maintenance";
    maintenanceUrl.search = "";
    return NextResponse.rewrite(maintenanceUrl, { status: 503 });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublicRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/register" ||
    pathname.startsWith("/register/") ||
    pathname === "/customer/signup" ||
    pathname.startsWith("/customer/signup/") ||
    pathname === "/customer/forgot-password" ||
    pathname.startsWith("/customer/forgot-password/") ||
    pathname === "/business-login" ||
    pathname.startsWith("/business-login/") ||
    pathname === "/admin-login" ||
    pathname.startsWith("/admin-login/") ||
    pathname === "/business-pending" ||
    pathname.startsWith("/business-pending/") ||
    pathname === "/businesses" ||
    pathname.startsWith("/businesses/") ||
    pathname === "/about" ||
    pathname.startsWith("/about/") ||
    pathname === "/contact" ||
    pathname.startsWith("/contact/") ||
    pathname === "/faqs" ||
    pathname.startsWith("/faqs/") ||
    pathname === "/terms" ||
    pathname.startsWith("/terms/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/logout/");

  const isCustomerRoute =
    pathname === "/customer" || pathname.startsWith("/customer/");

  const isBusinessRoute =
    pathname === "/dashboard/businesses" ||
    pathname.startsWith("/dashboard/businesses/");

  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  const isProtectedCustomerRoute =
    isCustomerRoute &&
    pathname !== "/customer/signup" &&
    !pathname.startsWith("/customer/signup/") &&
    pathname !== "/customer/forgot-password" &&
    !pathname.startsWith("/customer/forgot-password/");

  const isProtectedRoute =
    isProtectedCustomerRoute || isBusinessRoute || isAdminRoute;

  if (isPublicRoute) {
    return supabaseResponse;
  }

  if (isProtectedRoute && !user) {
    const loginUrl = request.nextUrl.clone();

    if (isProtectedCustomerRoute) {
      loginUrl.pathname = "/login";
    } else if (isBusinessRoute) {
      loginUrl.pathname = "/business-login";
    } else if (isAdminRoute) {
      loginUrl.pathname = "/admin-login";
    }

    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
