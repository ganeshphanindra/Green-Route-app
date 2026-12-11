const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

/**
 * Generates compact, well-structured test case entries from concise module definitions
 * so all 340+ GreenRoute web E2E test cases share consistent schema and formatting.
 */
function buildTestCatalog() {
  const rawDefinitions = [
    // =========================================================================
    // 1. SPLASH & ENTRY ROUTING (/ and /splash) - 15 cases
    // =========================================================================
    {
      module: 'Splash & Routing',
      subModule: 'Landing & Splash',
      route: '/',
      type: 'UI',
      priority: 'High',
      pre: 'User opens browser with cleared auth session.',
      cases: [
        ['Verify root URL renders Splash screen branding', 'Open / in browser.', 'URL = /', 'Page displays "GreenRoute" title and leaf emblem.', 'TC-001', 'TC_SPLASH_BRANDING'],
        ['Verify Splash screen subtitle matches eco mission', 'Open / and inspect subtitle.', 'URL = /', 'Subtitle "Eco-Friendly Route Recommendation" is visible.', 'TC-002', 'TC_SPLASH_BRANDING'],
        ['Verify Splash screen loading spinner and engine status text', 'Open / and observe loading indicator.', 'URL = /', 'Circular spinner and "Initializing GreenRoute Engine..." render.', 'TC-003', 'TC_SPLASH_BRANDING'],
        ['Verify direct navigation to /splash route', 'Navigate directly to /splash.', 'URL = /splash', 'Splash component renders cleanly without 404.', 'TC-004', 'TC_SPLASH_BRANDING'],
        ['Verify unauthenticated user redirects from / to /login', 'Open / without active Firebase session and wait ~2s.', 'No auth session', 'Router redirects automatically to /login.', 'TC-005', 'TC_SPLASH_REDIRECT'],
        ['Verify authenticated user redirects from / to /welcome', 'Open / with active Firebase session and wait ~2s.', 'Valid auth session', 'Router redirects automatically to /welcome.', 'TC-006', 'TC_AUTH_SESSION_REDIRECTS'],
        ['Verify Splash screen renders without React hydration errors', 'Open / and inspect browser console logs.', 'URL = /', 'Zero hydration mismatch warnings in console.', 'TC-007', 'TC_NO_CONSOLE_ERRORS'],
        ['Verify Splash screen dark mode palette rendering', 'Enable dark theme preference and open /.', 'Theme = dark', 'Background uses dark zinc palette with emerald accents.', 'TC-008', 'TC_SPLASH_THEME_VIEWPORTS'],
        ['Verify Splash screen light mode palette rendering', 'Use default light theme and open /.', 'Theme = light', 'Background uses soft #E8F5E9 mint gradient.', 'TC-009', 'TC_SPLASH_THEME_VIEWPORTS'],
        ['Verify Splash screen layout on mobile viewport (375x812)', 'Resize browser to 375x812 and open /.', 'Viewport 375x812', 'Logo, title, and spinner center without horizontal scroll.', 'TC-010', 'TC_SPLASH_THEME_VIEWPORTS'],
        ['Verify Splash screen layout on tablet viewport (768x1024)', 'Resize browser to 768x1024 and open /.', 'Viewport 768x1024', 'Splash card elements scale proportionally.', 'TC-011', 'TC_SPLASH_THEME_VIEWPORTS'],
        ['Verify Splash screen layout on desktop viewport (1440x900)', 'Resize browser to 1440x900 and open /.', 'Viewport 1440x900', 'Radial glow and centered content fit desktop cleanly.', 'TC-012', 'TC_SPLASH_THEME_VIEWPORTS'],
        ['Verify unknown route shows Next.js 404 page gracefully', 'Navigate to /non-existent-route.', 'URL = /non-existent-route', '404 status/view shown without uncaught application crash.', 'TC-013', 'TC_SPLASH_EARLY_NAV'],
        ['Verify browser Back from /login after splash redirect', 'Wait for / -> /login redirect, then press Back.', 'History stack', 'App handles navigation cleanly without crash loop.', 'TC-014', 'TC_SPLASH_THEME_VIEWPORTS'],
        ['Verify Splash timer cleans up on early route navigation', 'Open / and navigate to /register before 1800ms elapses.', 'Early navigation', 'Page stays on /register without delayed redirect to /login.', 'TC-015', 'TC_SPLASH_EARLY_NAV'],
      ],
    },

    // =========================================================================
    // 2. WELCOME ONBOARDING (/welcome) - 15 cases
    // =========================================================================
    {
      module: 'Welcome Onboarding',
      subModule: 'Welcome Screen',
      route: '/welcome',
      type: 'UI',
      priority: 'Medium',
      pre: 'User navigates to /welcome.',
      cases: [
        ['Verify Welcome screen greeting "Hello," renders', 'Open /welcome and inspect greeting.', 'URL = /welcome', '"Hello," label is visible above display name.', 'TC-016', 'TC_WELCOME_UI'],
        ['Verify default fallback display name "Green Route" when unauthenticated', 'Open /welcome with no user profile.', 'user = null', 'Display name defaults to "Green Route" with initial "G".', 'TC-017', 'TC_WELCOME_UI'],
        ['Verify authenticated user display name shows from Firestore profile', 'Sign in and open /welcome.', 'profile.name = "QA E2E User"', 'Heading displays user name from Firestore.', 'TC-018', 'TC_AUTH_SESSION_REDIRECTS'],
        ['Verify email prefix fallback when displayName is empty', 'Sign in with user having no displayName and open /welcome.', 'email = user@test.com', 'Heading falls back to email prefix or profile name cleanly.', 'TC-019', 'TC_AUTH_SESSION_REDIRECTS'],
        ['Verify profile avatar initial renders when photo URL is absent', 'Open /welcome for user without photo.', 'photoUrl = ""', 'Circular avatar displays uppercase first letter.', 'TC-020', 'TC_WELCOME_UI'],
        ['Verify hero title "Start Your Eco Journey" renders', 'Open /welcome and inspect hero section.', 'URL = /welcome', '"Start Your" and "Eco Journey" headline appear.', 'TC-021', 'TC_WELCOME_UI'],
        ['Verify subtitle "Every trip saves carbon." renders', 'Open /welcome and inspect subtitle.', 'URL = /welcome', 'Eco mission tagline is legible and centered.', 'TC-022', 'TC_WELCOME_UI'],
        ['Verify "Start Journey" button navigates to /dashboard', 'Click "Start Journey" button on /welcome.', 'Click button', 'Router navigates to /dashboard (or /login if unauthenticated).', 'TC-023', 'TC_WELCOME_CTA'],
        ['Verify floating leaves background overlay renders on /welcome', 'Open /welcome and check decorative overlay.', 'URL = /welcome', 'FloatingLeaves container mounts without blocking clicks.', 'TC-024', 'TC_WELCOME_UI'],
        ['Verify Welcome screen keyboard focus reaches Start Journey button', 'Press Tab until "Start Journey" is focused and press Enter.', 'Keyboard Tab/Enter', 'Button activates and triggers navigation.', 'TC-025', 'TC_WELCOME_A11Y_DARK'],
        ['Verify Welcome screen mobile responsiveness (375x812)', 'Set viewport to 375x812 and open /welcome.', 'Viewport 375x812', 'No horizontal overflow; full-width CTA button accessible.', 'TC-026', 'TC_WELCOME_RESPONSIVE'],
        ['Verify Welcome screen tablet responsiveness (768x1024)', 'Set viewport to 768x1024 and open /welcome.', 'Viewport 768x1024', 'Content remains centered within max-w-md column.', 'TC-027', 'TC_WELCOME_RESPONSIVE'],
        ['Verify Welcome screen dark mode contrast', 'Enable dark mode and open /welcome.', 'Theme = dark', 'Text and emerald accents maintain clear contrast.', 'TC-028', 'TC_WELCOME_A11Y_DARK'],
        ['Verify Welcome screen image avatar / fallback renders cleanly', 'Sign in and inspect avatar container on /welcome.', 'Authenticated session', 'User avatar image or initial renders inside circular frame.', 'TC-029', 'TC_AUTH_SESSION_REDIRECTS'],
        ['Verify Welcome screen emoji landscape banner renders', 'Open /welcome and inspect graphic row.', 'URL = /welcome', 'Eco transport icons render cleanly.', 'TC-030', 'TC_WELCOME_UI'],
      ],
    },

    // =========================================================================
    // 3. LOGIN PAGE (/login) - 55 cases
    // =========================================================================
    {
      module: 'Authentication - Login',
      subModule: 'UI & Branding',
      route: '/login',
      type: 'UI',
      priority: 'Critical',
      pre: 'User is unauthenticated and opens /login.',
      cases: [
        ['Verify Login page header and GreenRoute title render', 'Navigate to /login.', 'URL = /login', 'H1 "GreenRoute" and leaf logo circle are visible.', 'TC-031', 'TC_LOGIN_UI'],
        ['Verify Login page subtitle "Eco-Friendly Navigation System" renders', 'Navigate to /login and inspect subtitle.', 'URL = /login', 'Subtitle text is visible.', 'TC-032', 'TC_LOGIN_UI'],
        ['Verify "Welcome Back 👋" greeting header renders', 'Navigate to /login.', 'URL = /login', '"Welcome Back" and "Continue your eco-friendly journey." show.', 'TC-033', 'TC_LOGIN_UI'],
        ['Verify Email or Phone input label and placeholder', 'Inspect email/phone input on /login.', 'Label = Email or Phone Number', 'Placeholder "name@example.com or +1234567890" is present.', 'TC-034', 'TC_LOGIN_UI'],
        ['Verify Password input label, placeholder, and masked type', 'Inspect password input on /login.', 'Label = Password', 'Input type is "password" with placeholder "••••••••".', 'TC-035', 'TC_LOGIN_UI'],
        ['Verify Login submit button is visible and enabled initially', 'Inspect submit button on /login.', 'Initial state', 'Button labeled "Login" is visible and enabled.', 'TC-036', 'TC_LOGIN_UI'],
        ['Verify "Continue with Google" button renders on /login', 'Inspect OAuth buttons on /login.', 'Initial state', 'Google button is visible and enabled.', 'TC-037', 'TC_LOGIN_UI'],
        ['Verify "Sign in with Passkey" button renders on /login', 'Inspect Passkey button on /login.', 'Initial state', '"Sign in with Passkey" button is visible and enabled.', 'TC-038', 'TC_LOGIN_UI'],
        ['Verify "Remember Me" checkbox is checked by default', 'Inspect Remember Me checkbox on /login.', 'Default state', 'Checkbox is checked (true) on initial load.', 'TC-039', 'TC_LOGIN_UI'],
        ['Verify "Forgot Password?" link points to /forgot-password', 'Inspect Forgot Password link href.', 'href = /forgot-password', 'Link navigates to /forgot-password on click.', 'TC-040', 'TC_NAV_FORGOT_PASSWORD'],
        ['Verify "Create Account" link points to /register', 'Inspect Create Account link href.', 'href = /register', 'Link navigates to /register on click.', 'TC-041', 'TC_NAV_REGISTER'],
      ],
    },
    {
      module: 'Authentication - Login',
      subModule: 'Form Validation',
      route: '/login',
      type: 'Validation',
      priority: 'Critical',
      pre: 'User is on /login.',
      cases: [
        ['Verify empty form submission shows both required errors', 'Leave email and password empty and click Login.', 'email="", password=""', '"Email or phone number is required" and "Password is required" appear.', 'TC-042', 'TC_LOGIN_EMPTY_BOTH'],
        ['Verify empty email with filled password shows email error only', 'Enter password only and click Login.', 'email="", password="Password1!"', '"Email or phone number is required" shows; no password error.', 'TC-043', 'TC_LOGIN_EMPTY_EMAIL'],
        ['Verify filled email with empty password shows password error only', 'Enter valid email, leave password empty, click Login.', 'email="user@test.com", password=""', '"Password is required" appears; no email error.', 'TC-044', 'TC_LOGIN_EMPTY_PASSWORD'],
        ['Verify whitespace-only email triggers required validation', 'Enter "   " in email, enter password, click Login.', 'email="   "', '"Email or phone number is required" appears.', 'TC-045', 'TC_LOGIN_WHITESPACE_EMAIL'],
        ['Verify email missing domain after @ triggers format error', 'Enter "user@" and password, click Login.', 'email="user@"', '"Please enter a valid email address" appears.', 'TC-046', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify email missing TLD triggers format error', 'Enter "user@domain" and password, click Login.', 'email="user@domain"', '"Please enter a valid email address" appears.', 'TC-047', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify email missing local part before @ triggers format error', 'Enter "@domain.com" and password, click Login.', 'email="@domain.com"', '"Please enter a valid email address" appears.', 'TC-048', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify email missing TLD after dot triggers format error', 'Enter "user@.com" and password, click Login.', 'email="user@.com"', '"Please enter a valid email address" appears.', 'TC-049', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify email ending with trailing dot triggers format error', 'Enter "user@domain." and password, click Login.', 'email="user@domain."', '"Please enter a valid email address" appears.', 'TC-050', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify aria-invalid="true" sets on invalid email input', 'Submit empty email and inspect aria-invalid attribute.', 'email=""', 'Email input sets aria-invalid="true".', 'TC-051', 'TC_LOGIN_ARIA_INVALID'],
        ['Verify aria-invalid="true" sets on invalid password input', 'Submit empty password and inspect aria-invalid attribute.', 'password=""', 'Password input sets aria-invalid="true".', 'TC-052', 'TC_LOGIN_ARIA_INVALID'],
        ['Verify validation errors clear on valid subsequent submission', 'Trigger empty errors, fill valid format, submit again.', 'email="test@greenroute.app"', 'Inline email/password errors clear immediately.', 'TC-053', 'TC_LOGIN_ARIA_INVALID'],
        ['Verify numeric phone number accepted without email format error', 'Enter "9876543210" and password, submit.', 'email="9876543210"', 'No format validation error; formatted to 9876543210@greenroute.app.', 'TC-054', 'TC_LOGIN_PHONE_FORMAT'],
        ['Verify leading/trailing spaces in valid email are trimmed on submit', 'Enter " user@example.com " and password, submit.', 'email=" user@example.com "', 'Email trimmed before auth call.', 'TC-055', 'TC_LOGIN_TRIM_SHORT'],
        ['Verify single-character password passes non-empty client check', 'Enter valid email and "a", click Login.', 'password="a"', 'Client check passes and delegates to Firebase auth.', 'TC-056', 'TC_LOGIN_TRIM_SHORT'],
        ['Verify SQL injection string in email does not crash form', 'Enter "\' OR 1=1 --" in email and submit.', 'email="\' OR 1=1 --"', 'Handled safely without client exception.', 'TC-057', 'TC_LOGIN_BOUNDARY_SECURITY'],
        ['Verify XSS script tag in email renders safely as plain text', 'Enter "<script>alert(1)</script>@a.com" and submit.', 'XSS payload', 'No script executes; React escapes string.', 'TC-058', 'TC_LOGIN_BOUNDARY_SECURITY'],
        ['Verify very long email input (256+ chars) handled gracefully', 'Enter 260-char email and submit.', '260-char email', 'UI remains stable without layout break.', 'TC-059', 'TC_LOGIN_BOUNDARY_SECURITY'],
      ],
    },
    {
      module: 'Authentication - Login',
      subModule: 'Password Visibility & Controls',
      route: '/login',
      type: 'Functional',
      priority: 'High',
      pre: 'User is on /login.',
      cases: [
        ['Verify Password field masks typed characters by default', 'Type "Secret123!" into password field.', 'password="Secret123!"', 'Input type attribute equals "password".', 'TC-060', 'TC_PASSWORD_TOGGLE'],
        ['Verify clicking Show password toggle reveals plain text', 'Click eye icon button (aria-label="Show password").', 'Click toggle', 'Input type changes to "text" and aria-label becomes "Hide password".', 'TC-061', 'TC_PASSWORD_TOGGLE'],
        ['Verify clicking Hide password toggle re-masks password', 'Click toggle again (aria-label="Hide password").', 'Click toggle twice', 'Input type reverts to "password" and aria-label becomes "Show password".', 'TC-062', 'TC_PASSWORD_TOGGLE'],
        ['Verify Remember Me checkbox can be unchecked and rechecked', 'Click Remember Me checkbox twice.', 'Checkbox toggle', 'Checked state flips false then true.', 'TC-063', 'TC_REMEMBER_ME'],
        ['Verify pressing Enter inside Password input submits login form', 'Fill email & password, press Enter key.', 'Keys.ENTER', 'Form submits and triggers validation/auth.', 'TC-064', 'TC_ENTER_SUBMIT'],
        ['Verify pressing Enter inside Email input submits login form', 'Fill email & password, focus email, press Enter.', 'Keys.ENTER', 'Form submits cleanly.', 'TC-065', 'TC_ENTER_SUBMIT'],
        ['Verify Paste into password field works properly', 'Paste password string into password input.', 'Clipboard text', 'Password value updates cleanly.', 'TC-066', 'TC_LOGIN_PASTE'],
      ],
    },
    {
      module: 'Authentication - Login',
      subModule: 'Auth Responses, Snackbar & Rate Limiting',
      route: '/login',
      type: 'Security',
      priority: 'Critical',
      pre: 'User is on /login with network access.',
      cases: [
        ['Verify wrong credentials display generic error snackbar', 'Submit non-existent email and wrong password.', 'wrong@example.com / WrongPass1!', 'Snackbar displays "Incorrect email/phone or password. Please try again.".', 'TC-067', 'TC_LOGIN_INVALID_CREDS'],
        ['Verify error snackbar does not leak account existence', 'Compare error for non-existent user vs wrong password.', '2 invalid logins', 'Both display identical generic error message.', 'TC-068', 'TC_LOGIN_INVALID_CREDS'],
        ['Verify closing snackbar via Close notification button', 'Trigger error snackbar and click close X button.', 'aria-label="Close notification"', 'Snackbar disappears immediately.', 'TC-069', 'TC_SNACKBAR_CLOSE'],
        ['Verify snackbar auto-dismisses after ~4 seconds', 'Trigger error snackbar and wait 4.5 seconds.', 'Wait 4500ms', 'Snackbar auto-closes cleanly.', 'TC-070', 'TC_SNACKBAR_AUTO_DISMISS'],
        ['Verify Login button shows "Signing in..." spinner during auth', 'Submit credentials and observe button state immediately.', 'Submit login', 'Spinner and "Signing in..." text appear; inputs disabled.', 'TC-071', 'TC_LOGIN_INVALID_CREDS'],
        ['Verify 4 failed attempts do not trigger lockout yet', 'Submit invalid credentials 4 times consecutively.', '4 failed attempts', 'No lockout banner appears; form stays enabled.', 'TC-072', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify 5th consecutive failed attempt activates 60s lockout', 'Submit invalid credentials 5 times consecutively.', '5 failed attempts', 'Lockout banner "Security Lockout Active" and 60s snackbar appear.', 'TC-073', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify all inputs and buttons disable during security lockout', 'Inspect email, password, checkbox, Login, Google, Passkey during lockout.', 'Active lockout', 'All form controls have disabled=true.', 'TC-074', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify lockout countdown decrements every second', 'Observe lockout banner text over 3 seconds.', 'Active lockout', 'Remaining seconds counter decrements (e.g., 60s -> 58s).', 'TC-075', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify submitting form programmatically during lockout is blocked', 'Attempt submit while lockoutRemaining > 0.', 'Active lockout', 'Snackbar warns to wait remaining seconds; no auth request sent.', 'TC-076', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify lockout automatically clears after 60 seconds', 'Wait 60s until countdown reaches 0.', 'Wait 60s', 'Lockout banner hides, inputs re-enable, failedAttempts resets.', 'TC-077', 'TC_LOGIN_LOCKOUT_UNLOCK'],
        ['Verify valid credentials log in and redirect to /dashboard', 'Enter valid test email & password and click Login.', 'Valid test account', 'Success snackbar shows and URL transitions to /dashboard.', 'TC-078', 'TC_LOGIN_VALID_AUTH'],
        ['Verify authenticated user visiting /login auto-redirects to /dashboard', 'While signed in, navigate to /login.', 'Active auth session', 'useEffect redirects user to /dashboard.', 'TC-079', 'TC_AUTH_SESSION_REDIRECTS'],
        ['Verify Google Sign-In button click initiates OAuth popup flow', 'Click "Continue with Google" button.', 'Click Google CTA', 'Google loading spinner activates and OAuth popup opens (and handles popup close).', 'TC-080', 'TC_GOOGLE_OAUTH_POPUP'],
      ],
    },
    {
      module: 'Authentication - Login',
      subModule: 'Passkey Modal',
      route: '/login',
      type: 'Functional',
      priority: 'High',
      pre: 'User is on /login.',
      cases: [
        ['Verify clicking "Sign in with Passkey" opens PasskeyModal', 'Click "Sign in with Passkey" button.', 'Click Passkey CTA', 'Modal opens displaying "Passkey Authentication".', 'TC-081', 'TC_PASSKEY_MODAL'],
        ['Verify PasskeyModal displays WebAuthn device support badge', 'Open PasskeyModal and inspect support badge.', 'Modal open', 'Displays WebAuthn Browser API supported/unsupported status.', 'TC-082', 'TC_PASSKEY_MODAL'],
        ['Verify PasskeyModal lists required backend configuration items', 'Open PasskeyModal and inspect requirements list.', 'Modal open', 'Displays RP server, FIDO2 registration, and Firebase WebAuthn items.', 'TC-083', 'TC_PASSKEY_MODAL'],
        ['Verify PasskeyModal closes when clicking "Got it" button', 'Open PasskeyModal and click "Got it".', 'Click Got it', 'Modal closes and login form is accessible again.', 'TC-084', 'TC_PASSKEY_MODAL'],
        ['Verify PasskeyModal closes when clicking X close button', 'Open PasskeyModal and click button[aria-label="Close modal"].', 'Click Close modal', 'Modal closes cleanly.', 'TC-085', 'TC_PASSKEY_MODAL'],
      ],
    },

    // =========================================================================
    // 4. REGISTRATION PAGE (/register) - 50 cases
    // =========================================================================
    {
      module: 'Authentication - Register',
      subModule: 'UI & Navigation',
      route: '/register',
      type: 'UI',
      priority: 'Critical',
      pre: 'User opens /register.',
      cases: [
        ['Verify Register page renders "Create Your Account" heading', 'Navigate to /register.', 'URL = /register', 'Heading "Create Your Account" and sprout emblem render.', 'TC-086', 'TC_REGISTER_UI'],
        ['Verify all 4 registration inputs render with placeholders', 'Inspect Full Name, Email/Phone, Password, Confirm Password inputs.', 'URL = /register', 'All 4 inputs render with expected labels and placeholders.', 'TC-087', 'TC_REGISTER_UI'],
        ['Verify Terms checkbox and Terms/Privacy links render', 'Inspect Terms checkbox area on /register.', 'URL = /register', 'Checkbox and links to /terms and /privacy (target="_blank") exist.', 'TC-088', 'TC_REGISTER_UI'],
        ['Verify "Sign In" link at bottom navigates back to /login', 'Click "Sign In" link on /register.', 'Click Sign In', 'Browser navigates to /login.', 'TC-089', 'TC_REGISTER_UI'],
        ['Verify "Terms of Service" link opens /terms', 'Inspect or open Terms of Service link.', 'href = /terms', '/terms page loads Terms & Conditions.', 'TC-090', 'TC_PUBLIC_LEGAL'],
        ['Verify "Privacy Policy" link opens /privacy', 'Inspect or open Privacy Policy link.', 'href = /privacy', '/privacy page loads Privacy Policy.', 'TC-091', 'TC_PUBLIC_LEGAL'],
      ],
    },
    {
      module: 'Authentication - Register',
      subModule: 'Field Validation',
      route: '/register',
      type: 'Validation',
      priority: 'Critical',
      pre: 'User is on /register.',
      cases: [
        ['Verify empty registration submission flags all required fields', 'Click "Create Account" with all fields empty.', 'All fields empty', 'Errors show for Name, Email/Phone, Password, Confirm Password, and Terms.', 'TC-092', 'TC_REGISTER_EMPTY'],
        ['Verify empty Full Name displays "Full Name is required"', 'Leave Full Name empty, fill other fields, submit.', 'name=""', '"Full Name is required" displays.', 'TC-093', 'TC_REGISTER_EMPTY'],
        ['Verify whitespace-only Full Name fails required validation', 'Enter "   " as Full Name and submit.', 'name="   "', '"Full Name is required" displays.', 'TC-094', 'TC_REGISTER_VALIDATION'],
        ['Verify empty Email/Phone displays required error', 'Fill Name only, leave Email empty, submit.', 'email=""', '"Email or phone number is required" displays.', 'TC-095', 'TC_REGISTER_EMPTY'],
        ['Verify invalid Email with @ displays format error', 'Enter "bad@email" in Email/Phone and submit.', 'email="bad@email"', '"Please enter a valid email address" displays.', 'TC-096', 'TC_REGISTER_VALIDATION'],
        ['Verify numeric phone number passes email validation on register', 'Enter "9876543210" in Email/Phone.', 'email="9876543210"', 'No email format error; converted to 9876543210@greenroute.app.', 'TC-097', 'TC_REGISTER_TERMS'],
        ['Verify empty Password displays "Password is required"', 'Leave Password empty and submit.', 'password=""', '"Password is required" displays.', 'TC-098', 'TC_REGISTER_EMPTY'],
        ['Verify password under 8 characters fails min-length check', 'Enter "Abc1!" (5 chars) as password and submit.', 'password="Abc1!"', '"Password must be at least 8 characters long" displays.', 'TC-099', 'TC_REGISTER_VALIDATION'],
        ['Verify exactly 7-character password fails min-length check', 'Enter "Abcd12!" (7 chars) and submit.', 'password="Abcd12!"', '"Password must be at least 8 characters long" displays.', 'TC-100', 'TC_REGISTER_VALIDATION'],
        ['Verify exactly 8-character password passes min-length check', 'Enter "Abcd123!" (8 chars) and submit.', 'password="Abcd123!"', 'Min-length validation passes.', 'TC-101', 'TC_REGISTER_TERMS'],
        ['Verify empty Confirm Password shows confirmation error', 'Fill Password, leave Confirm Password empty, submit.', 'confirmPassword=""', '"Please confirm your password" displays.', 'TC-102', 'TC_REGISTER_EMPTY'],
        ['Verify mismatched Confirm Password shows mismatch error', 'Enter "Password1!" and "Password2!", submit.', 'Mismatch', '"Passwords do not match" displays.', 'TC-103', 'TC_REGISTER_MISMATCH'],
        ['Verify case-sensitive password mismatch detection', 'Enter "Password1!" and "password1!", submit.', 'Case mismatch', '"Passwords do not match" displays.', 'TC-104', 'TC_REGISTER_MISMATCH'],
        ['Verify unchecked Terms checkbox shows agreement error', 'Fill all fields validly without checking Terms, submit.', 'agreeTerms=false', '"You must agree to the Terms of Service & Privacy Policy" displays.', 'TC-105', 'TC_REGISTER_TERMS'],
        ['Verify checking Terms checkbox clears Terms error on submit', 'Check Terms checkbox and re-submit.', 'agreeTerms=true', 'Terms validation error no longer appears.', 'TC-106', 'TC_REGISTER_TERMS'],
      ],
    },
    {
      module: 'Authentication - Register',
      subModule: 'Password Strength Meter & Account Creation',
      route: '/register',
      type: 'Functional',
      priority: 'High',
      pre: 'User is on /register.',
      cases: [
        ['Verify PasswordStrengthMeter is hidden when password is empty', 'Open /register with empty password.', 'password=""', 'PasswordStrengthMeter is not rendered in DOM.', 'TC-107', 'TC_PASSWORD_STRENGTH'],
        ['Verify PasswordStrengthMeter shows "Weak" for simple lowercase input', 'Type "abc" into Password field.', 'password="abc"', 'Meter renders with "Weak" label (1/5 criteria met).', 'TC-108', 'TC_PASSWORD_STRENGTH'],
        ['Verify PasswordStrengthMeter shows "Weak" for 2 met criteria', 'Type "abcdefgh" (length + lowercase).', 'password="abcdefgh"', 'Meter shows "Weak" with 33% width.', 'TC-109', 'TC_PASSWORD_STRENGTH'],
        ['Verify PasswordStrengthMeter shows "Medium" for 3 met criteria', 'Type "Abcdefgh" (len + upper + lower).', 'password="Abcdefgh"', 'Meter shows "Medium" with 66% width.', 'TC-110', 'TC_PASSWORD_STRENGTH'],
        ['Verify PasswordStrengthMeter shows "Medium" for 4 met criteria', 'Type "Abcdefg1" (len + upper + lower + number).', 'password="Abcdefg1"', 'Meter shows "Medium" with 66% width.', 'TC-111', 'TC_PASSWORD_STRENGTH'],
        ['Verify PasswordStrengthMeter shows "Strong" when all 5 criteria met', 'Type "Abcdef1!" (len + upper + lower + num + special).', 'password="Abcdef1!"', 'Meter shows "Strong" with 100% emerald bar.', 'TC-112', 'TC_PASSWORD_STRENGTH'],
        ['Verify checklist item "Minimum 8 characters" toggles green', 'Type 7 chars then 8th char.', 'Length 7 -> 8', 'Checklist item updates from unmet to met.', 'TC-113', 'TC_PASSWORD_STRENGTH'],
        ['Verify checklist item "Uppercase letter" detects A-Z', 'Type "a" then "A".', 'Uppercase added', 'Uppercase requirement marked met.', 'TC-114', 'TC_PASSWORD_STRENGTH'],
        ['Verify checklist item "Lowercase letter" detects a-z', 'Type "A" then "a".', 'Lowercase added', 'Lowercase requirement marked met.', 'TC-115', 'TC_PASSWORD_STRENGTH'],
        ['Verify checklist item "Number" detects 0-9', 'Type "Abc" then "1".', 'Digit added', 'Number requirement marked met.', 'TC-116', 'TC_PASSWORD_STRENGTH'],
        ['Verify checklist item "Special character" detects symbols', 'Type "Abc1" then "@".', 'Special char added', 'Special character requirement marked met.', 'TC-117', 'TC_PASSWORD_STRENGTH'],
        ['Verify Password & Confirm Password eye toggles work independently', 'Toggle show/hide on Password field only.', 'Click Password toggle', 'Password becomes visible while Confirm Password remains masked.', 'TC-118', 'TC_REGISTER_TOGGLES_AND_TAB'],
        ['Verify existing email registration shows duplicate account banner', 'Attempt register with already-registered email.', 'Existing email', 'Amber banner "An account with this email already exists." with Sign In & Forgot Password links.', 'TC-119', 'TC_REGISTER_DUPLICATE_BANNER'],
        ['Verify duplicate banner Sign In button navigates to /login', 'Click "Sign In" inside existing account banner.', 'Click Sign In', 'Navigates to /login.', 'TC-120', 'TC_REGISTER_DUPLICATE_BANNER'],
        ['Verify duplicate banner Forgot Password button navigates to /forgot-password', 'Click "Forgot Password?" inside banner.', 'Click Forgot Password', 'Navigates to /forgot-password.', 'TC-121', 'TC_REGISTER_DUPLICATE_BANNER'],
        ['Verify successful registration creates Firestore user profile', 'Submit new unique account details.', 'New user payload', 'Firebase Auth user & Firestore user profile created; redirects to /dashboard.', 'TC-122', 'TC_REGISTER_CREATE_USER'],
        ['Verify loading state shows "Creating account..." and disables inputs', 'Submit valid registration and inspect button.', 'Submit form', 'Button shows spinner "Creating account..." and disables controls.', 'TC-123', 'TC_REGISTER_CREATE_USER'],
        ['Verify Google Sign-Up button on /register works', 'Click "Continue with Google" on /register.', 'Click Google button', 'OAuth flow initiates and handles popup close cleanly.', 'TC-124', 'TC_REGISTER_EXTRA'],
        ['Verify authenticated user on /register auto-redirects to /dashboard', 'Open /register while logged in.', 'Active session', 'Automatically redirects to /dashboard.', 'TC-125', 'TC_AUTH_SESSION_REDIRECTS'],
        ['Verify Register card responsive layout on mobile 375x812', 'Open /register on 375x812 viewport.', 'Viewport 375x812', 'Checklist grid stacks to 1 column with no horizontal overflow.', 'TC-126', 'TC_RESPONSIVE_REGISTER'],
        ['Verify Register card responsive layout on desktop 1440x900', 'Open /register on 1440x900 viewport.', 'Viewport 1440x900', 'Checklist grid shows 2 columns cleanly.', 'TC-127', 'TC_RESPONSIVE_REGISTER'],
        ['Verify Unicode characters in Full Name field accepted', 'Enter "Ganesh Phanindra 🌿" as Full Name.', 'Unicode name', 'Accepted without validation error.', 'TC-128', 'TC_REGISTER_EXTRA'],
        ['Verify clearing password hides PasswordStrengthMeter again', 'Type password then backspace to empty.', 'password=""', 'Meter unmounts cleanly.', 'TC-129', 'TC_PASSWORD_STRENGTH'],
        ['Verify special character regex handles brackets and quotes', 'Test password "Abc1234[".', 'Bracket char', 'Special character criterion marked met.', 'TC-130', 'TC_PASSWORD_STRENGTH'],
        ['Verify tab order across Register form inputs and buttons', 'Tab sequentially through all Register controls.', 'Keyboard Tab', 'Focus order follows logical top-to-bottom flow.', 'TC-131', 'TC_REGISTER_TOGGLES_AND_TAB'],
        ['Verify dark mode styling on Register page', 'Set dark mode and inspect /register.', 'Theme = dark', 'Card uses dark zinc-900 background and readable labels.', 'TC-132', 'TC_REGISTER_EXTRA'],
        ['Verify snackbar closes manually on /register', 'Trigger error snackbar and click close button.', 'Close click', 'Snackbar closes immediately.', 'TC-133', 'TC_REGISTER_EXTRA'],
        ['Verify network error during register shows friendly snackbar', 'Simulate offline mode and submit valid registration.', 'Offline network', 'Error snackbar displays without app crash.', 'TC-134', 'TC_OFFLINE_NETWORK'],
        ['Verify double-clicking Create Account does not fire duplicate calls', 'Click Create Account rapidly twice.', 'Double click', 'Disabled state prevents second submission while loading=true.', 'TC-135', 'TC_REGISTER_EXTRA'],
      ],
    },

    // =========================================================================
    // 5. FORGOT PASSWORD (/forgot-password) - 25 cases
    // =========================================================================
    {
      module: 'Authentication - Forgot Password',
      subModule: 'Password Recovery Flow',
      route: '/forgot-password',
      type: 'Functional',
      priority: 'High',
      pre: 'User opens /forgot-password.',
      cases: [
        ['Verify Forgot Password page heading "Reset Your Password" renders', 'Navigate to /forgot-password.', 'URL = /forgot-password', 'Heading, lock icon, and recovery subtitle render.', 'TC-136', 'TC_FORGOT_UI'],
        ['Verify Email Address input label and placeholder render', 'Inspect email input on /forgot-password.', 'type="email"', 'Label "Email Address" and placeholder "name@example.com" render.', 'TC-137', 'TC_FORGOT_UI'],
        ['Verify "Continue" submit button renders', 'Inspect submit button on /forgot-password.', 'Initial state', 'Button labeled "Continue" is enabled.', 'TC-138', 'TC_FORGOT_UI'],
        ['Verify "Back to Login" link navigates to /login', 'Click "Back to Login" link.', 'href = /login', 'Router navigates back to /login.', 'TC-139', 'TC_FORGOT_BACK'],
        ['Verify empty email submission shows "Email address is required"', 'Click "Continue" with empty input.', 'email=""', 'Inline error "Email address is required" appears.', 'TC-140', 'TC_FORGOT_EMPTY'],
        ['Verify whitespace-only input shows "Email address is required"', 'Enter "   " and click "Continue".', 'email="   "', 'Inline error "Email address is required" appears.', 'TC-141', 'TC_FORGOT_EMPTY'],
        ['Verify invalid email format triggers validation', 'Enter "invalid-email" and click "Continue".', 'email="invalid-email"', 'Browser/custom validation blocks submit with invalid format error.', 'TC-142', 'TC_FORGOT_INVALID'],
        ['Verify email without TLD (user@domain) fails validation', 'Enter "user@domain" and click "Continue".', 'email="user@domain"', '"Please enter a valid email address" or native email error displays.', 'TC-143', 'TC_FORGOT_INVALID'],
        ['Verify non-existent email reset request handled safely without crash', 'Enter "nobody12345@example.com" and click "Continue".', 'Unknown email', 'Handled cleanly (error or generic success depending on Firebase enumeration setting).', 'TC-144', 'TC_FORGOT_VALID_RESET'],
        ['Verify valid registered email triggers reset link success view', 'Enter valid user email and click "Continue".', 'Registered email', 'Success card "Reset link sent." and confirmation snackbar show.', 'TC-145', 'TC_FORGOT_VALID_RESET'],
        ['Verify success view displays the target email address', 'Complete reset submit and inspect success message.', 'Registered email', 'Target email highlighted in emerald inside confirmation text.', 'TC-146', 'TC_FORGOT_VALID_RESET'],
        ['Verify "Try sending to another email" resets form state', 'Click "Try sending to another email" on success view.', 'Click reset', 'Form reappears with cleared email input.', 'TC-147', 'TC_FORGOT_VALID_RESET'],
        ['Verify loading spinner "Sending reset link..." displays during submit', 'Submit valid email and observe button.', 'Submit form', 'Button shows spinner and disables during request.', 'TC-148', 'TC_FORGOT_VALID_RESET'],
        ['Verify numeric phone input converts to @greenroute.app if bypassed native type', 'Submit numeric value with form noValidate.', 'Digits only', 'Converted to digits@greenroute.app.', 'TC-149', 'TC_FORGOT_INVALID'],
        ['Verify Enter key in Email input submits reset form', 'Type email and press Enter.', 'Keys.ENTER', 'Form submission triggers.', 'TC-150', 'TC_FORGOT_EXTRA'],
        ['Verify network offline error displays check-network snackbar', 'Simulate offline and submit valid email.', 'Offline', '"Unable to send reset link. Please check your network and try again." displays.', 'TC-151', 'TC_OFFLINE_NETWORK'],
        ['Verify aria-invalid sets true when email error is present', 'Submit empty form and inspect aria-invalid.', 'email=""', 'Input sets aria-invalid="true".', 'TC-152', 'TC_FORGOT_EXTRA'],
        ['Verify snackbar dismiss button works on /forgot-password', 'Trigger snackbar and click close.', 'Close click', 'Snackbar closes.', 'TC-153', 'TC_FORGOT_EXTRA'],
        ['Verify mobile 375x812 viewport rendering of /forgot-password', 'Resize to 375x812 and inspect page.', 'Viewport 375x812', 'Card fits cleanly without horizontal scroll.', 'TC-154', 'TC_RESPONSIVE_PUBLIC'],
        ['Verify desktop 1440x900 viewport rendering of /forgot-password', 'Resize to 1440x900 and inspect page.', 'Viewport 1440x900', 'Card stays centered at max-w-md.', 'TC-155', 'TC_FORGOT_EXTRA'],
        ['Verify dark mode rendering on /forgot-password', 'Toggle dark mode and inspect /forgot-password.', 'Theme = dark', 'Card and text use dark theme styles cleanly.', 'TC-156', 'TC_FORGOT_EXTRA'],
        ['Verify XSS payload in email input does not execute', 'Enter "<img src=x onerror=alert(1)>" and submit.', 'XSS input', 'Rejected safely without script execution.', 'TC-157', 'TC_FORGOT_EXTRA'],
        ['Verify Back browser button from /forgot-password returns to /login', 'Navigate /login -> /forgot-password then browser Back.', 'Browser Back', 'Returns to /login.', 'TC-158', 'TC_FORGOT_BACK'],
        ['Verify double-click on Continue prevented while loading', 'Click Continue rapidly.', 'Double click', 'Handled safely without crash.', 'TC-159', 'TC_FORGOT_EXTRA'],
        ['Verify zero console errors on /forgot-password load', 'Open /forgot-password and inspect console logs.', 'URL = /forgot-password', 'No runtime or React errors logged.', 'TC-160', 'TC_NO_CONSOLE_ERRORS'],
      ],
    },

    // =========================================================================
    // 6. AUTH ROUTE GUARDS & PUBLIC PAGES - 20 cases
    // =========================================================================
    {
      module: 'Route Guards & Public Pages',
      subModule: 'Access Control',
      route: '/dashboard',
      type: 'Security',
      priority: 'Critical',
      pre: 'User is unauthenticated.',
      cases: [
        ['Verify unauthenticated access to /dashboard redirects to /login', 'Navigate directly to /dashboard without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-161', 'TC_GUARD_DASHBOARD'],
        ['Verify unauthenticated access to /navigation redirects to /login', 'Navigate directly to /navigation without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-162', 'TC_GUARD_NAVIGATION'],
        ['Verify unauthenticated access to /history redirects to /login', 'Navigate directly to /history without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-163', 'TC_GUARD_HISTORY'],
        ['Verify unauthenticated access to /analytics redirects to /login', 'Navigate directly to /analytics without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-164', 'TC_GUARD_ANALYTICS'],
        ['Verify unauthenticated access to /profile redirects to /login', 'Navigate directly to /profile without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-165', 'TC_GUARD_PROFILE'],
        ['Verify unauthenticated access to /profile/edit redirects to /login', 'Navigate directly to /profile/edit without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-166', 'TC_GUARD_PROFILE_EDIT'],
        ['Verify unauthenticated access to /settings redirects to /login', 'Navigate directly to /settings without auth.', 'No auth session', 'Browser redirects to /login.', 'TC-167', 'TC_GUARD_SETTINGS'],
        ['Verify protected pages do not flash sensitive data before redirect', 'Open /dashboard unauthenticated and observe render.', 'No auth session', 'Displays loading state until redirect to /login completes.', 'TC-168', 'TC_GUARD_DASHBOARD'],
        ['Verify /terms page is publicly accessible without login', 'Navigate to /terms unauthenticated.', 'URL = /terms', '"Terms & Conditions" and "Terms of Service" render.', 'TC-169', 'TC_PUBLIC_LEGAL'],
        ['Verify /privacy page is publicly accessible without login', 'Navigate to /privacy unauthenticated.', 'URL = /privacy', '"Privacy Policy" and "Your Privacy & Data Protection" render.', 'TC-170', 'TC_PUBLIC_LEGAL'],
        ['Verify /about page is publicly accessible without login', 'Navigate to /about unauthenticated.', 'URL = /about', '"About GreenRoute" and version "v1.0.0 Pro" render.', 'TC-171', 'TC_PUBLIC_ABOUT'],
        ['Verify Back button on /terms navigates cleanly', 'Click Back button on /terms.', 'Click Back', 'Returns to previous page cleanly.', 'TC-172', 'TC_PUBLIC_LEGAL'],
        ['Verify Back button on /privacy navigates cleanly', 'Click Back button on /privacy.', 'Click Back', 'Returns to previous page cleanly.', 'TC-173', 'TC_PUBLIC_LEGAL'],
        ['Verify Back button on /about navigates cleanly', 'Click Back button on /about.', 'Click Back', 'Returns to previous page cleanly.', 'TC-174', 'TC_PUBLIC_ABOUT'],
        ['Verify /about displays Lead Developer and Firebase status', 'Open /about and inspect info rows.', 'URL = /about', 'Displays Lead Developer, App Version, Firebase, Cloudinary rows.', 'TC-175', 'TC_PUBLIC_ABOUT'],
        ['Verify /terms renders effective date August 2026', 'Open /terms and inspect metadata.', 'URL = /terms', '"Effective date: August 2026" is displayed.', 'TC-176', 'TC_PUBLIC_LEGAL'],
        ['Verify /privacy renders last updated August 2026', 'Open /privacy and inspect metadata.', 'URL = /privacy', '"Last updated: August 2026" is displayed.', 'TC-177', 'TC_PUBLIC_LEGAL'],
        ['Verify /ai page mounts AiAssistantModal cleanly', 'Open /ai and inspect modal.', 'URL = /ai', 'AI Assistant modal renders and closing redirects to /dashboard.', 'TC-178', 'TC_AI_MODAL_AND_API'],
        ['Verify session logout invalidates access to /dashboard', 'Sign out from Settings/Profile then open /dashboard.', 'Signed out', 'Redirects immediately back to /login.', 'TC-179', 'TC_AUTH_LOGOUT_AND_GUARD'],
        ['Verify page refresh on authenticated /dashboard keeps session active', 'Sign in, open /dashboard, refresh page (F5).', 'Valid session', 'Firebase auth persistence keeps user on /dashboard.', 'TC-180', 'TC_AUTH_SESSION_REDIRECTS'],
      ],
    },

    // =========================================================================
    // 7. DASHBOARD & ECO ROUTE PLANNER (/dashboard) - 35 cases
    // =========================================================================
    {
      module: 'Dashboard & Route Planner',
      subModule: 'Route Planning & Metrics',
      route: '/dashboard',
      type: 'Integration',
      priority: 'Critical',
      pre: 'User is signed in and on /dashboard.',
      cases: [
        ['Verify Dashboard loads greeting with authenticated user name', 'Open /dashboard after login.', 'Authenticated', 'Header shows user greeting and avatar.', 'TC-181', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify Dashboard displays all 5 vehicle options in selector', 'Inspect vehicle select options on /dashboard.', 'Vehicles list', 'Car, Bike, Bus, Cycle, Walk options are present.', 'TC-182', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify default selected vehicle on Dashboard is Bike', 'Open /dashboard and inspect active vehicle.', 'Default = Bike', 'Bike option is selected by default.', 'TC-183', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify switching selected vehicle updates select value', 'Select Cycle then Car in Choose Vehicle dropdown.', 'Select vehicles', 'Selected option updates cleanly.', 'TC-184', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify empty source and destination route calculation shows error', 'Leave inputs blank and click Find Green Route.', 'source="", dest=""', 'Validation error snackbar prompts for locations.', 'TC-185', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify identical source and destination shows validation warning', 'Enter "Chennai" for both source and destination.', 'Same location', 'Prevents calculation and notifies user.', 'TC-186', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify Swap button exchanges Source and Destination values', 'Enter "A" in Source and "B" in Dest, click Swap.', 'Click Swap', 'Source becomes "B" and Destination becomes "A".', 'TC-187', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify GPS button triggers browser geolocation lookup', 'Click Use Current Location button.', 'Click GPS', 'Requests geolocation and reverse-geocodes address.', 'TC-188', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify route calculation displays distance and duration', 'Enter valid Source and Destination and calculate route.', 'Chennai -> Tambaram', 'Route summary card displays distance (km) and duration.', 'TC-189', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify route summary displays carbon emission and AI recommendation', 'Inspect emission metrics in route summary.', 'Valid route', 'Shows Carbon Emission and AI Recommendation box.', 'TC-190', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify route summary displays fuel used and fuel cost', 'Inspect fuel & cost metrics in route summary.', 'Valid route', 'Fuel Used (L) and Fuel Cost displayed.', 'TC-191', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify route summary displays Eco Score badge', 'Inspect eco score on calculated route.', 'Valid route', 'Eco Score value renders cleanly.', 'TC-192', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Walk and Cycle modes show zero tailpipe CO2 emissions', 'Select Cycle or Walk and calculate route.', 'Vehicle = Cycle/Walk', 'CO2 emission equals 0.0 kg.', 'TC-193', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify changing vehicle after calculation auto-recalculates route', 'Calculate for Car, then select Cycle and wait ~1.5s.', 'Vehicle change', 'Metrics automatically recalculate for Cycle.', 'TC-194', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify route calculation auto-saves trip to Firestore', 'Calculate route while authenticated.', 'Valid route', 'Trip document created in Firestore RouteHistory.', 'TC-195', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Dashboard displays Real-Time Sync footer badge', 'Inspect footer sync card on /dashboard.', 'Firestore sync', 'Real-Time Sync Active card displays cleanly.', 'TC-196', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Floating AI Assistant button opens AiAssistantModal', 'Click floating AI button on /dashboard.', 'Click FAB', 'AiAssistantModal opens over dashboard.', 'TC-197', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify closing AiAssistantModal returns focus to /dashboard', 'Click close inside AI modal.', 'Close modal', 'Modal dismisses cleanly.', 'TC-198', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify View Map & Navigate action buttons render on /dashboard', 'Inspect View Map and Navigate buttons.', 'Dashboard actions', 'View Map routes to /navigation; Navigate checks inputs.', 'TC-199', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify custom fuel prices from Settings reflect in Dashboard savings', 'Set custom petrol price in Settings, calculate route.', 'localStorage petrol', 'Fuel cost calculation uses custom petrol price.', 'TC-200', 'TC_AUTH_SETTINGS'],
        ['Verify short (<3 char) source input skips live auto-recalculation', 'Type "ab" after prior calculation.', 'Length < 3', 'Debounce skips premature geocoding API call.', 'TC-201', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify loading spinner displays during async route calculation', 'Trigger calculation and observe button/summary.', 'isCalculating', 'Completes async route summary cleanly.', 'TC-202', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify unresolvable location name shows friendly error message', 'Enter gibberish "zzzz9999xxxx" and calculate.', 'Invalid place', 'Error snackbar informs user without crash.', 'TC-203', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Bottom Navbar highlights Dashboard tab as active', 'Inspect bottom navigation bar on /dashboard.', 'URL = /dashboard', 'Dashboard tab shows active green pill styling.', 'TC-204', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify Bottom Navbar navigates to Analytics, History, Settings, Profile', 'Click each Navbar link from /dashboard.', 'Click nav items', 'Each link routes to its corresponding page.', 'TC-205', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify Dashboard mobile viewport layout (375x812)', 'Resize to 375x812 on /dashboard.', 'Viewport 375x812', 'Cards stack vertically; bottom navbar remains reachable.', 'TC-206', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Dashboard desktop viewport layout (1440x900)', 'Resize to 1440x900 on /dashboard.', 'Viewport 1440x900', 'Layout centers cleanly with max width constraint.', 'TC-207', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Dashboard dark mode rendering', 'Enable dark mode and inspect /dashboard.', 'Theme = dark', 'Cards, inputs, and text render with dark mode palette.', 'TC-208', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify Brand logo and header render on /dashboard', 'Inspect GreenRoute logo and header.', 'URL = /dashboard', 'Logo and displayName pill render cleanly.', 'TC-209', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify View Map button navigates to /navigation', 'Click View Map button on /dashboard.', 'Click View Map', 'Navigates to /navigation.', 'TC-210', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify multiple rapid vehicle changes debounce cleanly', 'Switch Car -> Bus -> Cycle rapidly.', 'Rapid select', 'Final Cycle vehicle settles cleanly without crash.', 'TC-211', 'TC_AUTH_DASHBOARD_ROUTES'],
        ['Verify keyboard accessibility on Dashboard vehicle select', 'Focus Choose Vehicle select and press arrow key.', 'Keyboard nav', 'Selected vehicle updates properly.', 'TC-212', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify Dashboard handles fresh user with 0 trips gracefully', 'Sign in as brand new user with 0 trips.', '0 trips', 'Displays clean UI without NaN or undefined.', 'TC-213', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify Sign Out clears user state and redirects to /login', 'Sign out via Profile/Settings.', 'Sign out', 'Redirects to /login.', 'TC-214', 'TC_AUTH_LOGOUT_AND_GUARD'],
        ['Verify zero console errors during full Dashboard route flow', 'Run route calculation and inspect console.', 'Console check', 'No uncaught JS errors.', 'TC-215', 'TC_AUTH_DASHBOARD_ROUTES'],
      ],
    },

    // =========================================================================
    // 8. NAVIGATION PAGE (/navigation) - 25 cases
    // =========================================================================
    {
      module: 'Navigation & Map',
      subModule: 'Eco Navigation Flow',
      route: '/navigation',
      type: 'Functional',
      priority: 'High',
      pre: 'User is signed in and on /navigation.',
      cases: [
        ['Verify Navigation page renders MapPlaceholder and route inputs', 'Open /navigation.', 'Authenticated', 'Map component, Source, Dest, and 5 vehicles render.', 'TC-216', 'TC_AUTH_NAVIGATION'],
        ['Verify default selected vehicle on /navigation is Bicycle', 'Inspect vehicle buttons on /navigation.', 'Default = Bicycle', 'Cycle (Bicycle) is active initially.', 'TC-217', 'TC_AUTH_NAVIGATION'],
        ['Verify empty Source/Dest submit shows error snackbar', 'Click calculate with empty inputs.', 'source="", dest=""', 'Snackbar shows "Please enter starting location and destination.".', 'TC-218', 'TC_AUTH_NAVIGATION'],
        ['Verify Swap locations interchanges inputs and shows info snackbar', 'Enter "Point A" & "Point B" and click Swap.', 'Click Swap', 'Inputs swap and snackbar displays "Locations interchanged".', 'TC-219', 'TC_AUTH_NAVIGATION'],
        ['Verify calculating route opens Insights bottom sheet', 'Enter Source & Dest and click Calculate.', 'Valid inputs', 'Bottom sheet opens showing route metrics.', 'TC-220', 'TC_AUTH_NAVIGATION'],
        ['Verify Car emission calculation uses 0.19 rate (12.4 * 0.19 = 2.36)', 'Select Car and calculate route.', 'Vehicle = Car', 'Emission displays ~2.36 kg and CO2 saved = 0.', 'TC-221', 'TC_AUTH_NAVIGATION'],
        ['Verify Motorbike emission calculation uses 0.08 rate', 'Select Bike (Motorbike) and calculate route.', 'Vehicle = Motorbike', 'Emission displays ~0.99 kg and Eco Score = 88.', 'TC-222', 'TC_AUTH_NAVIGATION'],
        ['Verify Bus emission calculation uses 0.05 rate', 'Select Bus and calculate route.', 'Vehicle = Bus', 'Emission displays ~0.62 kg and Eco Score = 88.', 'TC-223', 'TC_AUTH_NAVIGATION'],
        ['Verify Bicycle calculates 0.0 emission and Eco Score 98', 'Select Cycle (Bicycle) and calculate route.', 'Vehicle = Bicycle', 'Emission = 0.0, Eco Score = 98, Zero Emission recommendation.', 'TC-224', 'TC_AUTH_NAVIGATION'],
        ['Verify Walk calculates 0.0 emission and 2 hrs 10 mins duration', 'Select Walk and calculate route.', 'Vehicle = Walk', 'Duration shows "2 hrs 10 mins", Emission = 0.0, Score = 98.', 'TC-225', 'TC_AUTH_NAVIGATION'],
        ['Verify closing Insights bottom sheet hides sheet overlay', 'Click close button on Insights bottom sheet.', 'Click Close', 'Bottom sheet dismisses smoothly.', 'TC-226', 'TC_AUTH_NAVIGATION'],
        ['Verify saving trip from Navigation persists record to Firestore', 'Click Save/Confirm trip inside Insights sheet.', 'Click Save', 'Trip saved to Firestore with snackbar feedback.', 'TC-227', 'TC_AUTH_NAVIGATION'],
        ['Verify GPS button error/fallback when geolocation unavailable/denied', 'Trigger geolocation error/denial and click GPS button.', 'Permission denied', 'Handles fallback gracefully without crash.', 'TC-228', 'TC_AUTH_NAVIGATION'],
        ['Verify GPS button populates Source when coordinates allowed', 'Allow mock geolocation (e.g. 13.0827, 80.2707) and click GPS.', 'Mock coords', 'Source input fills via reverseGeocodeAsync.', 'TC-229', 'TC_AUTH_NAVIGATION'],
        ['Verify calculating state shows spinner for ~600ms', 'Submit route and observe button immediately.', 'calculating=true', 'Loading indicator displays until sheet opens.', 'TC-230', 'TC_AUTH_NAVIGATION'],
        ['Verify recommendation message changes for motorized vs eco vehicles', 'Compare Car recommendation vs Bicycle recommendation.', 'Car vs Bicycle', 'Car suggests Bicycle/Bus; Bicycle shows Zero Emission message.', 'TC-231', 'TC_AUTH_NAVIGATION'],
        ['Verify fuelSaved and moneySaved values render in Insights sheet', 'Open Insights sheet and inspect savings.', 'Valid route', 'Fuel saved (~1.0 L) and money saved render accurately.', 'TC-232', 'TC_AUTH_NAVIGATION'],
        ['Verify Navbar visibility on /navigation', 'Inspect bottom navigation bar on /navigation.', 'URL = /navigation', 'Navbar renders cleanly without overlapping CTA.', 'TC-233', 'TC_AUTH_NAVIGATION'],
        ['Verify mobile 375x812 layout of Navigation page & bottom sheet', 'Resize to 375x812 and open Insights sheet.', 'Viewport 375x812', 'Bottom sheet fits within mobile screen cleanly.', 'TC-234', 'TC_AUTH_NAVIGATION'],
        ['Verify tablet 768x1024 layout of Navigation page', 'Resize to 768x1024 on /navigation.', 'Viewport 768x1024', 'Map and controls align cleanly.', 'TC-235', 'TC_AUTH_NAVIGATION'],
        ['Verify desktop 1440x900 layout of Navigation page', 'Resize to 1440x900 on /navigation.', 'Viewport 1440x900', 'Map fills container without layout overflow.', 'TC-236', 'TC_AUTH_NAVIGATION'],
        ['Verify dark mode on Navigation page and Insights bottom sheet', 'Enable dark mode and open Insights sheet.', 'Theme = dark', 'Dark map style / card styling applies consistently.', 'TC-237', 'TC_AUTH_NAVIGATION'],
        ['Verify whitespace-only Source fails calculation validation', 'Enter "   " in Source, "Dest" in Dest, calculate.', 'source="   "', 'Validation snackbar triggers.', 'TC-238', 'TC_AUTH_NAVIGATION'],
        ['Verify whitespace-only Destination fails calculation validation', 'Enter "Src" in Source, "   " in Dest, calculate.', 'dest="   "', 'Validation snackbar triggers.', 'TC-239', 'TC_AUTH_NAVIGATION'],
        ['Verify zero console errors on /navigation', 'Open /navigation, calculate route, inspect console.', 'Console check', 'No runtime errors logged.', 'TC-240', 'TC_AUTH_NAVIGATION'],
      ],
    },

    // =========================================================================
    // 9. TRIP HISTORY & EXPORT (/history) - 25 cases
    // =========================================================================
    {
      module: 'Trip History & Export',
      subModule: 'Filtering, Sorting & Reporting',
      route: '/history',
      type: 'Functional',
      priority: 'High',
      pre: 'User is signed in and on /history.',
      cases: [
        ['Verify History page renders search bar, filters, and export button', 'Open /history.', 'Authenticated', 'Search input, vehicle chips, sort dropdown, Export button visible.', 'TC-241', 'TC_AUTH_HISTORY'],
        ['Verify search query filters trips by source or destination', 'Type query in search box.', 'query="Chennai" or "Central"', 'Only matching trips display.', 'TC-242', 'TC_AUTH_HISTORY'],
        ['Verify search query is case-insensitive', 'Compare lowercase vs uppercase search query.', 'Case insensitive', 'Same matching trips appear.', 'TC-243', 'TC_AUTH_HISTORY'],
        ['Verify vehicle filter "All" displays all recorded trips', 'Select "All" filter.', 'filter="All"', 'All trips render.', 'TC-244', 'TC_AUTH_HISTORY'],
        ['Verify vehicle filter isolates Car/Bike/Bus/Cycle/Walk trips', 'Select vehicle filter buttons.', 'filter="Bike" / "Car"', 'Only trips matching selected vehicle render.', 'TC-245', 'TC_AUTH_HISTORY'],
        ['Verify sort by "newest" orders latest timestamp first', 'Select sort="newest".', 'sort="newest"', 'Trips ordered newest first.', 'TC-246', 'TC_AUTH_HISTORY'],
        ['Verify sort by "oldest" orders earliest timestamp first', 'Select sort="oldest".', 'sort="oldest"', 'Trips ordered oldest first.', 'TC-247', 'TC_AUTH_HISTORY'],
        ['Verify sort by "distance" orders longest distance first', 'Select sort="distance".', 'sort="distance"', 'Trips ordered descending by distance.', 'TC-248', 'TC_AUTH_HISTORY'],
        ['Verify sort by "carbon" orders by CO2 metric', 'Select sort="carbon".', 'sort="carbon"', 'Trips ordered by lowest CO2 emission.', 'TC-249', 'TC_AUTH_HISTORY'],
        ['Verify sort by "score" orders by eco score', 'Select sort="score".', 'sort="score"', 'Trips ordered descending by eco score.', 'TC-250', 'TC_AUTH_HISTORY'],
        ['Verify pagination counter displays visible vs total trips', 'Inspect "Showing X of Y trips" counter on /history.', 'Trips list', 'Counter caps visible trips at visibleCount (6).', 'TC-251', 'TC_AUTH_HISTORY'],
        ['Verify scrolling history container supports pagination cleanly', 'Scroll history container on /history.', 'Scroll event', 'Scroll handler executes without error.', 'TC-252', 'TC_AUTH_HISTORY'],
        ['Verify clicking View Full Details expands trip card metrics', 'Click "View Full Details" on a trip card.', 'Click toggle', 'Expanded details view opens for that trip ID.', 'TC-253', 'TC_AUTH_HISTORY'],
        ['Verify deleting a trip removes it from Firestore and UI list', 'Click Delete Trip button on a trip card.', 'Click delete', 'Trip removed and confirmation snackbar shown.', 'TC-254', 'TC_AUTH_HISTORY'],
        ['Verify Export button opens Export Report modal', 'Click Export Report button on /history.', 'Click Export', 'Export modal opens with PDF, CSV, JSON options.', 'TC-255', 'TC_AUTH_HISTORY'],
        ['Verify exporting empty filtered list shows error snackbar', 'Search non-matching text so 0 trips show, then export.', '0 filtered trips', 'Snackbar displays "No trip records available to export.".', 'TC-256', 'TC_AUTH_HISTORY'],
        ['Verify CSV export triggers file download', 'Select CSV format and click Download Report.', 'format="csv"', 'exportTripsToCSV downloads .csv and shows success snackbar.', 'TC-257', 'TC_AUTH_HISTORY'],
        ['Verify JSON export triggers file download', 'Select JSON format and click Download Report.', 'format="json"', 'exportTripsToJSON downloads .json and shows success snackbar.', 'TC-258', 'TC_AUTH_HISTORY'],
        ['Verify PDF export triggers report generation', 'Select PDF format and click Download Report.', 'format="pdf"', 'exportTripsToPDF generates report and shows success snackbar.', 'TC-259', 'TC_AUTH_HISTORY'],
        ['Verify closing Export modal via Cancel dismisses modal', 'Click Cancel in Export modal.', 'Click Cancel', 'Modal closes without exporting.', 'TC-260', 'TC_AUTH_HISTORY'],
        ['Verify combined search + vehicle filter works together', 'Enter query and select vehicle filter simultaneously.', 'Query + filter', 'Displays intersection of both criteria.', 'TC-261', 'TC_AUTH_HISTORY'],
        ['Verify empty search result shows "No Trips Found" state', 'Search non-matching string on /history.', '0 matches', '"No Trips Found" empty state card renders.', 'TC-262', 'TC_AUTH_HISTORY'],
        ['Verify History tab is highlighted active in bottom Navbar', 'Inspect Navbar on /history.', 'URL = /history', 'History tab shows active indicator.', 'TC-263', 'TC_AUTH_HISTORY'],
        ['Verify History page mobile 375x812 responsiveness', 'Resize to 375x812 on /history.', 'Viewport 375x812', 'Filter controls wrap cleanly without horizontal scroll.', 'TC-264', 'TC_AUTH_HISTORY'],
        ['Verify History page dark mode rendering', 'Enable dark mode on /history.', 'Theme = dark', 'Trip cards and export modal render in dark theme.', 'TC-265', 'TC_AUTH_HISTORY'],
      ],
    },

    // =========================================================================
    // 10. ANALYTICS & AI ASSISTANT (/analytics and /ai) - 20 cases
    // =========================================================================
    {
      module: 'Analytics & AI Assistant',
      subModule: 'Charts & Gemini AI',
      route: '/analytics',
      type: 'Integration',
      priority: 'High',
      pre: 'User is signed in.',
      cases: [
        ['Verify Analytics page renders summary KPI cards', 'Open /analytics.', 'Authenticated', 'CO2 Avoided, Eco Score, Total Trips, Total Distance cards display.', 'TC-266', 'TC_AUTH_ANALYTICS'],
        ['Verify Analytics defaults show fallback stats when profile lacks metrics', 'Open /analytics for fresh account.', 'Fresh profile', 'Stats render cleanly without NaN.', 'TC-267', 'TC_AUTH_ANALYTICS'],
        ['Verify AnalyticsCharts renders Chart.js canvas elements', 'Inspect charts section on /analytics.', 'URL = /analytics', 'Canvas elements render with non-zero bounding boxes.', 'TC-268', 'TC_AUTH_ANALYTICS'],
        ['Verify Analytics stats reflect saved Firestore trips', 'Navigate to /analytics after saving trips.', 'Saved trips', 'Total trips and CO2/distance totals update live.', 'TC-269', 'TC_AUTH_ANALYTICS'],
        ['Verify Analytics tab is active in bottom Navbar', 'Inspect Navbar on /analytics.', 'URL = /analytics', 'Analytics tab highlighted active.', 'TC-270', 'TC_AUTH_ANALYTICS'],
        ['Verify Analytics page mobile 375x812 responsiveness', 'Resize to 375x812 on /analytics.', 'Viewport 375x812', 'Charts resize cleanly inside mobile viewport.', 'TC-271', 'TC_AUTH_ANALYTICS'],
        ['Verify Analytics page desktop 1440x900 responsiveness', 'Resize to 1440x900 on /analytics.', 'Viewport 1440x900', 'Multi-column chart/KPI layout renders cleanly.', 'TC-272', 'TC_AUTH_ANALYTICS'],
        ['Verify Analytics dark mode chart legibility', 'Enable dark mode on /analytics.', 'Theme = dark', 'Labels and card surfaces maintain readable contrast.', 'TC-273', 'TC_AUTH_ANALYTICS'],
        ['Verify /ai route opens AiAssistantModal immediately', 'Navigate to /ai.', 'URL = /ai', 'AiAssistantModal renders open on screen.', 'TC-274', 'TC_AI_MODAL_AND_API'],
        ['Verify closing /ai modal navigates to /dashboard', 'Click close button on /ai page modal.', 'Click close', 'Modal closes and router pushes /dashboard.', 'TC-275', 'TC_AI_MODAL_AND_API'],
        ['Verify AI Assistant displays welcome prompt & quick suggestions', 'Open AI Assistant modal.', 'Modal open', 'Eco travel prompt chips and input box display.', 'TC-276', 'TC_AI_MODAL_AND_API'],
        ['Verify empty AI message submission is prevented', 'Inspect disabled send button when prompt empty.', 'prompt=""', 'Send button disabled and no request sent.', 'TC-277', 'TC_AI_MODAL_AND_API'],
        ['Verify sending valid eco-route question calls AI backend', 'Type "Best eco transport for 5 km?" and send.', 'Valid prompt', 'User message renders and awaits AI response.', 'TC-278', 'TC_AI_MODAL_AND_API'],
        ['Verify AI response or fallback renders inside chat stream', 'Wait for AI API response.', 'API response', 'Assistant reply card appears below user message.', 'TC-279', 'TC_AI_MODAL_AND_API'],
        ['Verify AI API failure displays graceful fallback error message', 'Intercept /api/ai with 500 error and send message.', 'API 500', 'Chat shows friendly fallback without crashing modal.', 'TC-280', 'TC_AI_MODAL_AND_API'],
        ['Verify quick-suggestion chip populates/sends AI prompt', 'Click a suggested prompt chip inside AI modal.', 'Click chip', 'Prompt submits and appends message.', 'TC-281', 'TC_AI_MODAL_AND_API'],
        ['Verify chat list auto-scrolls to newest message', 'Send multiple prompts in AI chat.', '3+ messages', 'Scroll container stays at bottom.', 'TC-282', 'TC_AI_MODAL_AND_API'],
        ['Verify AI modal keyboard Enter sends message', 'Type prompt and press Enter.', 'Keys.ENTER', 'Message submits cleanly.', 'TC-283', 'TC_AI_MODAL_AND_API'],
        ['Verify /api/ai endpoint rejects malformed request body gracefully', 'POST {} to /api/ai.', 'Empty JSON', 'Returns HTTP 4xx/handled JSON error.', 'TC-284', 'TC_AI_MODAL_AND_API'],
        ['Verify /api/gemini endpoint handles missing prompt safely', 'POST {} to /api/gemini.', 'Empty JSON', 'Returns structured error without server crash.', 'TC-285', 'TC_AI_MODAL_AND_API'],
      ],
    },

    // =========================================================================
    // 11. PROFILE, EDIT PROFILE & SETTINGS (/profile, /profile/edit, /settings) - 35 cases
    // =========================================================================
    {
      module: 'Profile & Settings',
      subModule: 'Profile & Edit Profile',
      route: '/profile',
      type: 'Functional',
      priority: 'High',
      pre: 'User is signed in.',
      cases: [
        ['Verify Profile page displays user name, email, and avatar', 'Open /profile.', 'Authenticated', 'User identity and circular avatar render.', 'TC-286', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Profile displays 6 eco impact statistics', 'Inspect stats section on /profile.', 'Authenticated', 'Total Trips, Distance, CO2 Saved, Fuel, Money Saved, Avg Eco Score render.', 'TC-287', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Profile displays up to 3 recent trips', 'Open /profile with trips in Firestore.', 'Recent trips', 'Recent Trips section renders at most 3 items.', 'TC-288', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Edit Profile button navigates to /profile/edit', 'Click Edit Profile on /profile.', 'Click Edit', 'Router navigates to /profile/edit.', 'TC-289', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Settings button on Profile navigates to /settings', 'Click Settings link on /profile.', 'Click Settings', 'Router navigates to /settings.', 'TC-290', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Help modal opens and closes on /profile', 'Click Help & Support then close modal.', 'Click Help', 'Help modal opens and dismisses cleanly.', 'TC-291', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Share App triggers navigator.share or fallback copy', 'Click Share GreenRoute on /profile.', 'Click Share', 'Copies link and shows clipboard snackbar.', 'TC-292', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Logout on Profile logs out and redirects to /login', 'Click Logout on /profile.', 'Click Logout', 'User signed out and redirected to /login.', 'TC-293', 'TC_AUTH_LOGOUT_AND_GUARD'],
        ['Verify Edit Profile pre-fills existing user profile fields', 'Open /profile/edit.', 'Authenticated', 'Existing name and profile fields pre-populate.', 'TC-294', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Edit Profile validates empty full name', 'Clear name on /profile/edit and save.', 'name=""', 'Validation blocks saving empty name.', 'TC-295', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify updating name on /profile/edit persists to Firestore', 'Change name and save.', 'name="QA Updated"', 'Firestore profile updates and reflects on /profile.', 'TC-296', 'TC_AUTH_PROFILE_AND_EDIT'],
        ['Verify Profile tab is active in bottom Navbar', 'Inspect Navbar on /profile.', 'URL = /profile', 'Profile tab highlighted active.', 'TC-297', 'TC_AUTH_PROFILE_AND_EDIT'],
      ],
    },
    {
      module: 'Profile & Settings',
      subModule: 'Settings & Preferences',
      route: '/settings',
      type: 'Functional',
      priority: 'High',
      pre: 'User is signed in and on /settings.',
      cases: [
        ['Verify Settings page loads Theme, Vehicle, Route, Language controls', 'Open /settings.', 'Authenticated', 'All preference sections render properly.', 'TC-298', 'TC_AUTH_SETTINGS'],
        ['Verify switching theme to Dark updates document root class', 'Select Dark Theme on /settings.', 'Theme = dark', 'HTML element applies dark class and persists across reload.', 'TC-299', 'TC_AUTH_SETTINGS'],
        ['Verify switching theme to Light removes dark class', 'Select Light Theme on /settings.', 'Theme = light', 'Light palette applies across pages.', 'TC-300', 'TC_AUTH_SETTINGS'],
        ['Verify Default Vehicle selection persists to localStorage', 'Select "Cycle" as default vehicle and reload /settings.', 'greenroute_default_vehicle', 'localStorage saves "Cycle" and restores after reload.', 'TC-301', 'TC_AUTH_SETTINGS'],
        ['Verify Preferred Route selector updates selection', 'Change preferred route between Eco, Fastest, Shortest.', 'Select Shortest Route', 'Selection updates cleanly.', 'TC-302', 'TC_AUTH_SETTINGS'],
        ['Verify Language selector updates language state', 'Select another language option.', 'Change language', 'Language dropdown updates cleanly.', 'TC-303', 'TC_AUTH_SETTINGS'],
        ['Verify Traffic Alerts toggle switch flips state', 'Click Traffic Alerts switch.', 'Toggle switch', 'Switch state toggles true/false.', 'TC-304', 'TC_AUTH_SETTINGS'],
        ['Verify Weather Alerts and Eco Tips switches toggle independently', 'Toggle Weather Alerts and Eco Tips.', 'Toggle switches', 'Each switch maintains independent state.', 'TC-305', 'TC_AUTH_SETTINGS'],
        ['Verify Route Completion and Fuel Cost switches toggle', 'Toggle display preference switches.', 'Toggle switches', 'Switches update cleanly.', 'TC-306', 'TC_AUTH_SETTINGS'],
        ['Verify Carbon Emission, Eco Score, and AI Recommendation switches toggle', 'Toggle remaining rendered preference switches.', 'Toggle switches', 'All rendered switches update cleanly.', 'TC-307', 'TC_AUTH_SETTINGS'],
        ['Verify invalid Petrol price (<= 0 or text) shows error snackbar', 'Enter "0" or "-5" in Petrol Price and click Save.', 'petrolPrice="-5"', '"Please enter a valid Petrol price (> 0) or leave blank." shows.', 'TC-308', 'TC_AUTH_SETTINGS'],
        ['Verify invalid Diesel price (<= 0 or text) shows error snackbar', 'Enter "-2" in Diesel Price and click Save.', 'dieselPrice="-2"', '"Please enter a valid Diesel price (> 0) or leave blank." shows.', 'TC-309', 'TC_AUTH_SETTINGS'],
        ['Verify valid custom Petrol & Diesel prices save to localStorage', 'Enter "104.50" & "92.25" and click Save.', 'Valid prices', 'Saved with 2-decimal precision in localStorage.', 'TC-310', 'TC_AUTH_SETTINGS'],
        ['Verify clearing/resetting Petrol/Diesel inputs removes custom price keys', 'Click Reset Prices.', 'Reset prices', 'Custom keys removed from localStorage.', 'TC-311', 'TC_AUTH_SETTINGS'],
        ['Verify About modal opens and closes on /settings', 'Click About row on /settings.', 'activeModal="about"', 'About modal opens and closes cleanly.', 'TC-312', 'TC_AUTH_SETTINGS'],
        ['Verify Privacy modal opens and closes on /settings', 'Click Privacy row on /settings.', 'activeModal="privacy"', 'Privacy modal opens and closes cleanly.', 'TC-313', 'TC_AUTH_SETTINGS'],
        ['Verify Terms modal opens and closes on /settings', 'Click Terms row on /settings.', 'activeModal="terms"', 'Terms modal opens and closes cleanly.', 'TC-314', 'TC_AUTH_SETTINGS'],
        ['Verify Reset Settings confirmation modal restores defaults', 'Click Reset Settings and confirm inside modal.', 'activeModal="reset"', 'Settings revert to defaults.', 'TC-315', 'TC_AUTH_SETTINGS'],
        ['Verify Settings Sign Out logs user out to /login', 'Click Logout from GreenRoute on /settings.', 'Click Sign Out', 'Firebase signs out and redirects to /login.', 'TC-316', 'TC_AUTH_LOGOUT_AND_GUARD'],
        ['Verify Settings tab is active in bottom Navbar', 'Inspect Navbar on /settings.', 'URL = /settings', 'Settings tab shows active indicator.', 'TC-317', 'TC_AUTH_SETTINGS'],
        ['Verify Settings mobile 375x812 viewport layout', 'Resize to 375x812 on /settings.', 'Viewport 375x812', 'All toggles and fuel inputs fit without horizontal scroll.', 'TC-318', 'TC_AUTH_SETTINGS'],
        ['Verify Settings desktop 1440x900 viewport layout', 'Resize to 1440x900 on /settings.', 'Viewport 1440x900', 'Centered card layout renders cleanly.', 'TC-319', 'TC_AUTH_SETTINGS'],
        ['Verify zero console errors on /settings interactions', 'Toggle switches, open modals, inspect console.', 'Console check', 'No runtime JS errors logged.', 'TC-320', 'TC_AUTH_SETTINGS'],
      ],
    },

    // =========================================================================
    // 12. CROSS-CUTTING RESPONSIVE, ACCESSIBILITY & PERFORMANCE - 20 cases
    // =========================================================================
    {
      module: 'Responsive & Accessibility',
      subModule: 'Cross-Page Standards',
      route: '/login',
      type: 'Accessibility',
      priority: 'Medium',
      pre: 'Browser open on target route.',
      cases: [
        ['Verify /login has zero horizontal overflow at 375x812 mobile', 'Open /login at 375x812 and check scrollWidth <= innerWidth.', '375x812', 'document.documentElement.scrollWidth <= window.innerWidth.', 'TC-321', 'TC_RESPONSIVE_LOGIN'],
        ['Verify /login has zero horizontal overflow at 768x1024 tablet', 'Open /login at 768x1024 and check scrollWidth <= innerWidth.', '768x1024', 'No horizontal scrollbar present.', 'TC-322', 'TC_RESPONSIVE_LOGIN'],
        ['Verify /login has zero horizontal overflow at 1440x900 desktop', 'Open /login at 1440x900 and check scrollWidth <= innerWidth.', '1440x900', 'No horizontal scrollbar present.', 'TC-323', 'TC_RESPONSIVE_LOGIN'],
        ['Verify /register has zero horizontal overflow at 375x812 mobile', 'Open /register at 375x812 and check width.', '375x812', 'No horizontal scrollbar present.', 'TC-324', 'TC_RESPONSIVE_REGISTER'],
        ['Verify /forgot-password has zero horizontal overflow at 375x812 mobile', 'Open /forgot-password at 375x812 and check width.', '375x812', 'No horizontal scrollbar present.', 'TC-325', 'TC_RESPONSIVE_PUBLIC'],
        ['Verify /terms has zero horizontal overflow at 375x812 mobile', 'Open /terms at 375x812 and check width.', '375x812', 'No horizontal scrollbar present.', 'TC-326', 'TC_RESPONSIVE_PUBLIC'],
        ['Verify /privacy has zero horizontal overflow at 375x812 mobile', 'Open /privacy at 375x812 and check width.', '375x812', 'No horizontal scrollbar present.', 'TC-327', 'TC_RESPONSIVE_PUBLIC'],
        ['Verify /about has zero horizontal overflow at 375x812 mobile', 'Open /about at 375x812 and check width.', '375x812', 'No horizontal scrollbar present.', 'TC-328', 'TC_RESPONSIVE_PUBLIC'],
        ['Verify keyboard Tab traversal reaches all interactive elements on /login', 'Press Tab repeatedly on /login and record activeElement.', 'Keyboard Tab', 'Email, Password, Show toggle, Remember Me, Forgot, Login, Google, Passkey, Create Account all focusable.', 'TC-329', 'TC_A11Y_TAB_LOGIN'],
        ['Verify password toggle button has descriptive aria-label', 'Inspect eye icon button on /login and /register.', 'aria-label check', 'aria-label alternates between "Show password" and "Hide password".', 'TC-330', 'TC_PASSWORD_TOGGLE'],
        ['Verify snackbar close button has aria-label="Close notification"', 'Trigger snackbar and inspect button aria-label.', 'aria-label check', 'Button has aria-label="Close notification".', 'TC-331', 'TC_SNACKBAR_CLOSE'],
        ['Verify PasskeyModal close button has aria-label="Close modal"', 'Open PasskeyModal and inspect close button.', 'aria-label check', 'Button has aria-label="Close modal".', 'TC-332', 'TC_PASSKEY_MODAL'],
        ['Verify Navbar nav landmark has aria-label="Android Bottom Navigation"', 'Inspect nav element on authenticated page.', 'aria-label check', 'nav[aria-label="Android Bottom Navigation"] present.', 'TC-333', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify each Navbar link has matching aria-label', 'Inspect links inside Navbar.', 'aria-label check', 'Dashboard, Analytics, History, Settings, Profile labels exist.', 'TC-334', 'TC_AUTH_DASHBOARD_CORE'],
        ['Verify document title and HTML lang attribute are set', 'Inspect document.title and html[lang] on /login.', 'DOM head', 'Valid title and lang attribute configured.', 'TC-335', 'TC_A11Y_DOC_LANG'],
        ['Verify all public routes return HTTP 200 without 500 errors', 'Load /, /splash, /login, /register, /forgot-password, /terms, /privacy, /about.', 'Public routes', 'All routes render cleanly without HTTP 500 or Next.js error overlay.', 'TC-336', 'TC_PUBLIC_ROUTES_HEALTH'],
        ['Verify /login loads within acceptable time (< 5000ms)', 'Measure navigation timing for /login.', 'Performance', 'DOMContentLoaded + hydration completes under 5000ms.', 'TC-337', 'TC_PERF_LOGIN'],
        ['Verify zero severe browser console errors on /login', 'Inspect Chrome browser console logs after /login interactions.', 'Console logs', 'Zero SEVERE console errors logged.', 'TC-338', 'TC_NO_CONSOLE_ERRORS'],
        ['Verify zero severe browser console errors on /register', 'Inspect Chrome browser console logs after /register interactions.', 'Console logs', 'Zero SEVERE console errors logged.', 'TC-339', 'TC_NO_CONSOLE_ERRORS'],
        ['Verify zero severe browser console errors on /forgot-password', 'Inspect Chrome browser console logs after /forgot-password interactions.', 'Console logs', 'Zero SEVERE console errors logged.', 'TC-340', 'TC_NO_CONSOLE_ERRORS'],
      ],
    },
  ];

  const rows = [];
  for (const group of rawDefinitions) {
    for (const item of group.cases) {
      const [title, steps, testData, expected, id, autoKey] = item;
      rows.push({
        id,
        module: group.module,
        subModule: group.subModule,
        route: group.route,
        title,
        type: group.type,
        priority: group.priority,
        preconditions: group.pre,
        steps,
        testData,
        expected,
        autoKey,
      });
    }
  }
  return rows;
}

/**
 * Generates the formatted multi-sheet Excel workbook containing:
 *  1. Executive Summary (live Excel COUNTIF/COUNTIFS formulas by status, module, priority, type)
 *  2. Test Case Details (all 340 test cases with filtering, styling, and execution status)
 *  3. Execution Log (per-test Selenium run output)
 */
async function generateExcelReport({
  resultsMap = {},
  executionLogs = [],
  runMetadata = {},
  outputPath = path.resolve(__dirname, '..', 'reports', 'GreenRoute_E2E_Test_Cases.xlsx'),
} = {}) {
  const catalog = buildTestCatalog();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'GreenRoute QA Automation (Selenium WebDriver)';
  workbook.created = new Date();

  const colors = {
    headerBg: 'FF1B5E20',
    subHeaderBg: 'FF2E7D32',
    accentBg: 'FFE8F5E9',
    zebraBg: 'FFF7FCF9',
    border: 'FFC8E6C9',
    passBg: 'FFD1FAE5',
    passFg: 'FF065F46',
    failBg: 'FFFEE2E2',
    failFg: 'FF991B1B',
    skipBg: 'FFFEF3C7',
    skipFg: 'FF92400E',
    notRunBg: 'FFF1F5F9',
    notRunFg: 'FF475569',
  };

  const thinBorder = {
    top: { style: 'thin', color: { argb: colors.border } },
    left: { style: 'thin', color: { argb: colors.border } },
    bottom: { style: 'thin', color: { argb: colors.border } },
    right: { style: 'thin', color: { argb: colors.border } },
  };

  // ---------------------------------------------------------------------------
  // Sheet 2 first in memory? No, create sheets in order 1 -> 2 -> 3
  // ---------------------------------------------------------------------------
  const summarySheet = workbook.addWorksheet('Executive Summary', {
    views: [{ showGridLines: true }],
  });
  const detailSheet = workbook.addWorksheet('Test Case Details', {
    views: [{ state: 'frozen', ySplit: 2, showGridLines: true }],
  });
  const logSheet = workbook.addWorksheet('Execution Log', {
    views: [{ state: 'frozen', ySplit: 2, showGridLines: true }],
  });

  // ===========================================================================
  // SHEET 2: Test Case Details (340 rows, rows 3..342)
  // ===========================================================================
  detailSheet.mergeCells('A1:O1');
  const detailBanner = detailSheet.getCell('A1');
  detailBanner.value = `GreenRoute Web Frontend — Detailed E2E Test Case Suite (${catalog.length} Test Cases)`;
  detailBanner.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  detailBanner.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.headerBg } };
  detailBanner.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  detailSheet.getRow(1).height = 30;

  const detailHeaders = [
    'TC ID',
    'Module',
    'Sub-Module',
    'Route',
    'Test Case Title',
    'Test Type',
    'Priority',
    'Preconditions',
    'Test Steps',
    'Test Data',
    'Expected Result',
    'Actual Result',
    'Status',
    'Automation Coverage',
    'Duration (ms)',
  ];

  const headerRow = detailSheet.getRow(2);
  headerRow.values = detailHeaders;
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.subHeaderBg } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = thinBorder;
  });

  const startDataRow = 3;
  catalog.forEach((tc, index) => {
    const runResult = tc.autoKey ? resultsMap[tc.autoKey] : null;
    const status = runResult ? runResult.status : 'NOT RUN';
    const actualResult = runResult
      ? runResult.actualResult
      : tc.autoKey
        ? 'Pending live Selenium run against running GreenRoute web server.'
        : 'Documented E2E case (requires full authenticated/browser session or extended suite).';
    const automationLabel = tc.autoKey ? `Selenium (${tc.autoKey})` : 'Extended / Manual E2E';
    const duration = runResult && typeof runResult.durationMs === 'number' ? runResult.durationMs : '';

    const row = detailSheet.addRow([
      tc.id,
      tc.module,
      tc.subModule,
      tc.route,
      tc.title,
      tc.type,
      tc.priority,
      tc.preconditions,
      tc.steps,
      tc.testData,
      tc.expected,
      actualResult,
      status,
      automationLabel,
      duration,
    ]);

    row.height = 30;
    const isEven = index % 2 === 1;
    row.eachCell((cell, colNumber) => {
      cell.font = { size: 10, color: { argb: 'FF1E293B' } };
      cell.border = thinBorder;
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNumber === 1 || colNumber === 4 || colNumber === 6 || colNumber === 7 || colNumber === 13 || colNumber === 15 ? 'center' : 'left',
        wrapText: true,
      };
      if (isEven) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.zebraBg } };
      }
    });

    const statusCell = row.getCell(13);
    statusCell.font = { bold: true, size: 10 };
    if (status === 'PASS') {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.passBg } };
      statusCell.font.color = { argb: colors.passFg };
    } else if (status === 'FAIL') {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.failBg } };
      statusCell.font.color = { argb: colors.failFg };
    } else if (status === 'SKIPPED') {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.skipBg } };
      statusCell.font.color = { argb: colors.skipFg };
    } else {
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.notRunBg } };
      statusCell.font.color = { argb: colors.notRunFg };
    }
  });

  const endDataRow = startDataRow + catalog.length - 1;
  detailSheet.autoFilter = {
    from: { row: 2, column: 1 },
    to: { row: endDataRow, column: detailHeaders.length },
  };

  const detailWidths = [10, 24, 24, 16, 40, 14, 11, 28, 38, 22, 42, 42, 12, 26, 14];
  detailWidths.forEach((w, i) => {
    detailSheet.getColumn(i + 1).width = w;
  });

  // ===========================================================================
  // SHEET 1: Executive Summary (Formula-driven from 'Test Case Details')
  // ===========================================================================
  summarySheet.mergeCells('A1:H1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'GreenRoute Web Frontend — Selenium E2E Test Execution & Case Summary';
  titleCell.font = { bold: true, size: 15, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.headerBg } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  summarySheet.getRow(1).height = 34;

  // Run Metadata Section
  const metaRows = [
    ['Target Application', runMetadata.baseUrl || 'http://localhost:3000 (Next.js greenroute-web)'],
    ['Browser / Driver', runMetadata.browser || 'Google Chrome (Selenium WebDriver 4)'],
    ['Execution Timestamp', runMetadata.timestamp || new Date().toISOString()],
    ['Run Mode', runMetadata.mode || 'Catalog + Selenium E2E Suite (tests/login-tests.js)'],
    ['Total Test Cases', { formula: `COUNTA('Test Case Details'!A${startDataRow}:A${endDataRow})` }],
    ['Selenium Mapped Cases', { formula: `COUNTIF('Test Case Details'!N${startDataRow}:N${endDataRow},"Selenium*")` }],
    ['Passed', { formula: `COUNTIF('Test Case Details'!M${startDataRow}:M${endDataRow},"PASS")` }],
    ['Failed', { formula: `COUNTIF('Test Case Details'!M${startDataRow}:M${endDataRow},"FAIL")` }],
    ['Skipped', { formula: `COUNTIF('Test Case Details'!M${startDataRow}:M${endDataRow},"SKIPPED")` }],
    ['Not Run', { formula: `COUNTIF('Test Case Details'!M${startDataRow}:M${endDataRow},"NOT RUN")` }],
    ['Executed Pass Rate', { formula: `IF((C10+C11)=0,0,C10/(C10+C11))` }],
  ];

  summarySheet.getCell('A3').value = 'Execution & Suite Overview';
  summarySheet.getCell('A3').font = { bold: true, size: 12, color: { argb: colors.headerBg } };

  metaRows.forEach(([label, val], idx) => {
    const r = summarySheet.getRow(4 + idx);
    r.height = 21;
    const labelCell = r.getCell(1);
    const valCell = r.getCell(3);
    summarySheet.mergeCells(4 + idx, 1, 4 + idx, 2);
    summarySheet.mergeCells(4 + idx, 3, 4 + idx, 5);
    labelCell.value = label;
    labelCell.font = { bold: true, size: 10, color: { argb: 'FF1E293B' } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.accentBg } };
    valCell.value = val;
    valCell.font = { size: 10, bold: typeof val === 'object', color: { argb: 'FF0F172A' } };
    if (label === 'Executed Pass Rate') {
      valCell.numFmt = '0.0%';
    }
    for (let c = 1; c <= 5; c++) {
      r.getCell(c).border = thinBorder;
      r.getCell(c).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    }
  });

  // Module Summary Table
  const modHeaderRowNum = 17;
  summarySheet.getCell('A16').value = 'Module-Wise Test Case Breakdown';
  summarySheet.getCell('A16').font = { bold: true, size: 12, color: { argb: colors.headerBg } };

  const modHeaders = ['Module', 'Total Cases', 'Selenium Mapped', 'Passed', 'Failed', 'Skipped', 'Not Run', 'Executed Pass %'];
  const modHeaderRow = summarySheet.getRow(modHeaderRowNum);
  modHeaderRow.values = modHeaders;
  modHeaderRow.height = 24;
  modHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.subHeaderBg } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = thinBorder;
  });

  const uniqueModules = [...new Set(catalog.map((c) => c.module))];
  uniqueModules.forEach((modName, idx) => {
    const rNum = modHeaderRowNum + 1 + idx;
    const r = summarySheet.getRow(rNum);
    r.height = 21;
    const modCol = `'Test Case Details'!B${startDataRow}:B${endDataRow}`;
    const statusCol = `'Test Case Details'!M${startDataRow}:M${endDataRow}`;
    const autoCol = `'Test Case Details'!N${startDataRow}:N${endDataRow}`;

    r.values = [
      modName,
      { formula: `COUNTIF(${modCol},A${rNum})` },
      { formula: `COUNTIFS(${modCol},A${rNum},${autoCol},"Selenium*")` },
      { formula: `COUNTIFS(${modCol},A${rNum},${statusCol},"PASS")` },
      { formula: `COUNTIFS(${modCol},A${rNum},${statusCol},"FAIL")` },
      { formula: `COUNTIFS(${modCol},A${rNum},${statusCol},"SKIPPED")` },
      { formula: `COUNTIFS(${modCol},A${rNum},${statusCol},"NOT RUN")` },
      { formula: `IF((D${rNum}+E${rNum})=0,0,D${rNum}/(D${rNum}+E${rNum}))` },
    ];
    r.eachCell((cell, col) => {
      cell.border = thinBorder;
      cell.font = { size: 10, color: { argb: 'FF1E293B' } };
      cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'left' : 'center' };
      if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.zebraBg } };
      }
      if (col === 8) cell.numFmt = '0.0%';
    });
  });

  const totalModRowNum = modHeaderRowNum + 1 + uniqueModules.length;
  const totalModRow = summarySheet.getRow(totalModRowNum);
  totalModRow.height = 23;
  totalModRow.values = [
    'TOTAL',
    { formula: `SUM(B${modHeaderRowNum + 1}:B${totalModRowNum - 1})` },
    { formula: `SUM(C${modHeaderRowNum + 1}:C${totalModRowNum - 1})` },
    { formula: `SUM(D${modHeaderRowNum + 1}:D${totalModRowNum - 1})` },
    { formula: `SUM(E${modHeaderRowNum + 1}:E${totalModRowNum - 1})` },
    { formula: `SUM(F${modHeaderRowNum + 1}:F${totalModRowNum - 1})` },
    { formula: `SUM(G${modHeaderRowNum + 1}:G${totalModRowNum - 1})` },
    { formula: `IF((D${totalModRowNum}+E${totalModRowNum})=0,0,D${totalModRowNum}/(D${totalModRowNum}+E${totalModRowNum}))` },
  ];
  totalModRow.eachCell((cell, col) => {
    cell.font = { bold: true, size: 10, color: { argb: colors.headerBg } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.accentBg } };
    cell.border = thinBorder;
    cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'left' : 'center' };
    if (col === 8) cell.numFmt = '0.0%';
  });

  // Priority & Test Type Breakdown side-by-side below Module table
  const subTableStart = totalModRowNum + 2;
  summarySheet.getCell(`A${subTableStart}`).value = 'Priority Breakdown';
  summarySheet.getCell(`A${subTableStart}`).font = { bold: true, size: 11, color: { argb: colors.headerBg } };
  summarySheet.getCell(`E${subTableStart}`).value = 'Test Type Breakdown';
  summarySheet.getCell(`E${subTableStart}`).font = { bold: true, size: 11, color: { argb: colors.headerBg } };

  const pHeaderRow = summarySheet.getRow(subTableStart + 1);
  pHeaderRow.getCell(1).value = 'Priority';
  pHeaderRow.getCell(2).value = 'Count';
  pHeaderRow.getCell(3).value = 'Share %';
  pHeaderRow.getCell(5).value = 'Test Type';
  pHeaderRow.getCell(6).value = 'Count';
  pHeaderRow.getCell(7).value = 'Share %';
  pHeaderRow.height = 22;
  [1, 2, 3, 5, 6, 7].forEach((col) => {
    const cell = pHeaderRow.getCell(col);
    cell.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.subHeaderBg } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = thinBorder;
  });

  const priorities = ['Critical', 'High', 'Medium', 'Low'];
  const types = [...new Set(catalog.map((c) => c.type))];
  const maxSubRows = Math.max(priorities.length, types.length);

  for (let i = 0; i < maxSubRows; i++) {
    const rNum = subTableStart + 2 + i;
    const r = summarySheet.getRow(rNum);
    r.height = 20;

    if (i < priorities.length) {
      r.getCell(1).value = priorities[i];
      r.getCell(2).value = { formula: `COUNTIF('Test Case Details'!G${startDataRow}:G${endDataRow},A${rNum})` };
      r.getCell(3).value = { formula: `B${rNum}/$B$${totalModRowNum}` };
      r.getCell(3).numFmt = '0.0%';
      [1, 2, 3].forEach((c) => {
        r.getCell(c).border = thinBorder;
        r.getCell(c).alignment = { vertical: 'middle', horizontal: c === 1 ? 'left' : 'center' };
      });
    }

    if (i < types.length) {
      r.getCell(5).value = types[i];
      r.getCell(6).value = { formula: `COUNTIF('Test Case Details'!F${startDataRow}:F${endDataRow},E${rNum})` };
      r.getCell(7).value = { formula: `F${rNum}/$B$${totalModRowNum}` };
      r.getCell(7).numFmt = '0.0%';
      [5, 6, 7].forEach((c) => {
        r.getCell(c).border = thinBorder;
        r.getCell(c).alignment = { vertical: 'middle', horizontal: c === 5 ? 'left' : 'center' };
      });
    }
  }

  [32, 14, 16, 12, 18, 12, 12, 16].forEach((w, i) => {
    summarySheet.getColumn(i + 1).width = w;
  });

  // ===========================================================================
  // SHEET 3: Execution Log (Live Selenium run trace)
  // ===========================================================================
  logSheet.mergeCells('A1:G1');
  const logBanner = logSheet.getCell('A1');
  logBanner.value = 'Selenium WebDriver E2E Execution Log (tests/login-tests.js)';
  logBanner.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  logBanner.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.headerBg } };
  logBanner.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  logSheet.getRow(1).height = 28;

  const logHeaders = ['Run #', 'Test Key', 'Test Name', 'Status', 'Duration (ms)', 'Details / Error', 'Screenshot'];
  const logHeaderRow = logSheet.getRow(2);
  logHeaderRow.values = logHeaders;
  logHeaderRow.height = 22;
  logHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.subHeaderBg } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = thinBorder;
  });

  if (executionLogs.length === 0) {
    const row = logSheet.addRow([
      1,
      'CATALOG_ONLY',
      'Excel Test Case Catalog Generated',
      'INFO',
      0,
      'Run `npm test` inside selenium-tests/ with the Next.js server running to populate live Selenium execution results.',
      '',
    ]);
    row.eachCell((cell) => {
      cell.border = thinBorder;
      cell.alignment = { vertical: 'middle', wrapText: true };
    });
  } else {
    executionLogs.forEach((entry, idx) => {
      const row = logSheet.addRow([
        idx + 1,
        entry.key,
        entry.name,
        entry.status,
        entry.durationMs,
        entry.details || '',
        entry.screenshot || '',
      ]);
      row.height = 24;
      row.eachCell((cell, col) => {
        cell.border = thinBorder;
        cell.alignment = {
          vertical: 'middle',
          horizontal: col === 1 || col === 4 || col === 5 ? 'center' : 'left',
          wrapText: true,
        };
      });
    });
  }

  [10, 26, 44, 12, 15, 52, 34].forEach((w, i) => {
    logSheet.getColumn(i + 1).width = w;
  });

  await workbook.xlsx.writeFile(outputPath);
  return {
    outputPath,
    totalCases: catalog.length,
    mappedAutomatedCases: catalog.filter((c) => Boolean(c.autoKey)).length,
  };
}

if (require.main === module) {
  generateExcelReport()
    .then((summary) => {
      console.log(`Generated Excel report: ${summary.outputPath}`);
      console.log(`Total test cases: ${summary.totalCases} (Selenium-mapped: ${summary.mappedAutomatedCases})`);
    })
    .catch((err) => {
      console.error('Failed to generate Excel test case report:', err);
      process.exitCode = 1;
    });
}

module.exports = {
  buildTestCatalog,
  generateExcelReport,
};
