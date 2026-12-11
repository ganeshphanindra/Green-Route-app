const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

/**
 * Builds the 325-case Android Appium E2E test catalog covering all Activities,
 * BottomSheets, Dialogs, BottomNavigation, and Material views in com.greenroute.app.
 */
function buildAppiumTestCatalog() {
  const rawDefinitions = [
    // =========================================================================
    // 1. HOME / WELCOME LAUNCHER (HomeActivity) - 20 cases
    // =========================================================================
    {
      module: 'Home & Welcome Screen',
      subModule: 'HomeActivity Launcher',
      activity: '.HomeActivity',
      type: 'UI',
      priority: 'Critical',
      pre: 'App com.greenroute.app installed on Android device/emulator.',
      cases: [
        ['Verify HomeActivity launches cleanly as MAINLAUNCHER entry point', 'Launch com.greenroute.app.', 'Activity=.HomeActivity', 'HomeActivity renders without crash.', 'AND-001', 'TC_HOME_LAUNCH'],
        ['Verify greeting tvGreeting displays "Hello,"', 'Inspect id/tvGreeting on HomeActivity.', 'tvGreeting', 'Text equals "Hello,".', 'AND-002', 'TC_HOME_UI'],
        ['Verify welcome name tvUserWelcome renders user name or "Green Route"', 'Inspect id/tvUserWelcome.', 'tvUserWelcome', 'Displays profile name or fallback "Green Route".', 'AND-003', 'TC_HOME_UI'],
        ['Verify user avatar imgUserAvatar renders inside containerProfile', 'Inspect id/imgUserAvatar.', 'imgUserAvatar', 'Circular avatar image view is visible.', 'AND-004', 'TC_HOME_UI'],
        ['Verify main hero title tvMainTitle renders eco headline', 'Inspect id/tvMainTitle.', 'tvMainTitle', 'Main eco journey title is visible.', 'AND-005', 'TC_HOME_UI'],
        ['Verify subtitle tvMainSubtitle renders eco tagline', 'Inspect id/tvMainSubtitle.', 'tvMainSubtitle', 'Subtitle text renders cleanly.', 'AND-006', 'TC_HOME_UI'],
        ['Verify floating leaf views (imgFloatingLeaf1..4) mount cleanly', 'Inspect decorative leaf views on activity_home.', 'imgFloatingLeaf1..4', 'Leaves display without blocking touch targets.', 'AND-007', 'TC_HOME_UI'],
        ['Verify leaf divider dividerLeafContainer renders', 'Inspect id/dividerLeafContainer.', 'dividerLeafContainer', 'Leaf divider visible between greeting and hero.', 'AND-008', 'TC_HOME_UI'],
        ['Verify eco landscape illustration imgEcoLandscape renders', 'Inspect id/imgEcoLandscape.', 'imgEcoLandscape', 'Landscape graphic visible above CTA.', 'AND-009', 'TC_HOME_UI'],
        ['Verify Start Navigation CTA button btnStartNavigation is clickable', 'Inspect id/btnStartNavigation.', 'btnStartNavigation', 'Button is visible, enabled, and clickable.', 'AND-010', 'TC_HOME_UI'],
        ['Verify tapping btnStartNavigation transitions to MainActivity', 'Tap id/btnStartNavigation.', 'Tap button', 'Current activity becomes .MainActivity.', 'AND-011', 'TC_HOME_TO_MAIN'],
        ['Verify HomeActivity reloads user info cleanly in onResume', 'Background app and return to HomeActivity.', 'onResume', 'Profile name and avatar refresh without crash.', 'AND-012', 'TC_HOME_RESUME'],
        ['Verify HomeActivity portrait layout fits without clipping', 'Verify layout bounds in portrait orientation.', 'Portrait', 'All views fit inside screen width.', 'AND-013', 'TC_HOME_UI'],
        ['Verify HomeActivity handles guest/unauthenticated user gracefully', 'Open HomeActivity when Firebase currentUser is null.', 'user=null', 'Displays "Green Route" and default account icon.', 'AND-014', 'TC_HOME_GUEST'],
        ['Verify HomeActivity finishes cleanly after Start Navigation tap', 'Tap btnStartNavigation then press Android Back.', 'Back key', 'HomeActivity was finished; does not loop back unexpectedly.', 'AND-015', 'TC_HOME_TO_MAIN'],
        ['Verify Splash layout activity_splash views exist in APK resources', 'Inspect Splash resources (tvSplashLogo, tvSplashSubtitle, pbSplashProgress).', 'activity_splash', 'Splash views properly configured.', 'AND-016', 'TC_HOME_LAUNCH'],
        ['Verify HomeActivity supports dark/light theme configuration', 'Open HomeActivity under system night/day mode.', 'Night/Day', 'No contrast/resource crash.', 'AND-017', 'TC_HOME_RESUME'],
        ['Verify HomeActivity handles slow Firestore profile fetch without ANR', 'Launch HomeActivity and monitor UI responsiveness.', 'Firestore async', 'UI thread stays responsive; no ANR.', 'AND-018', 'TC_HOME_LAUNCH'],
        ['Verify HomeActivity displays updated name after EditProfileActivity', 'Edit profile name and reopen HomeActivity.', 'Updated profile', 'tvUserWelcome shows updated name.', 'AND-019', 'TC_HOME_RESUME'],
        ['Verify HomeActivity has valid content description/accessibility labels', 'Inspect accessibility tree on HomeActivity.', 'a11y tree', 'Interactive CTA has readable label.', 'AND-020', 'TC_HOME_UI'],
      ],
    },

    // =========================================================================
    // 2. LOGIN FLOW & SECURITY (LoginActivity) - 45 cases
    // =========================================================================
    {
      module: 'Authentication - Login',
      subModule: 'LoginActivity UI & Validation',
      activity: '.LoginActivity',
      type: 'Validation',
      priority: 'Critical',
      pre: 'LoginActivity is launched (unauthenticated or explicit intent).',
      cases: [
        ['Verify LoginActivity displays GreenRoute branding card and title', 'Start .LoginActivity and inspect tvBrandName, tvBrandTagline.', 'activity_login', 'Brand name and tagline display cleanly.', 'AND-021', 'TC_LOGIN_UI'],
        ['Verify LoginActivity displays Welcome Back title and subtitle', 'Inspect tvWelcomeTitle and tvWelcomeSubtitle.', 'activity_login', 'Welcome header renders inside layoutWelcome.', 'AND-022', 'TC_LOGIN_UI'],
        ['Verify Email/Phone input etEmailOrPhone and layout tilEmailOrPhone render', 'Inspect etEmailOrPhone.', 'tilEmailOrPhone', 'Input field visible and editable.', 'AND-023', 'TC_LOGIN_UI'],
        ['Verify Password input etPassword and tilPassword render masked', 'Inspect etPassword.', 'tilPassword', 'Password input visible with password transformation.', 'AND-024', 'TC_LOGIN_UI'],
        ['Verify Remember Me checkbox cbRememberMe renders', 'Inspect cbRememberMe.', 'cbRememberMe', 'Checkbox is visible and toggleable.', 'AND-025', 'TC_LOGIN_UI'],
        ['Verify Forgot Password link tvForgotPassword renders', 'Inspect tvForgotPassword.', 'tvForgotPassword', 'Clickable Forgot Password link visible.', 'AND-026', 'TC_LOGIN_UI'],
        ['Verify Login, Google Login, and Passkey buttons render enabled', 'Inspect btnLogin, btnGoogleLogin, btnPasskeyLogin.', 'Buttons', 'All 3 buttons visible and enabled.', 'AND-027', 'TC_LOGIN_UI'],
        ['Verify Create Account link tvCreateAccount renders at bottom', 'Inspect tvCreateAccount.', 'tvCreateAccount', 'Create Account link visible.', 'AND-028', 'TC_LOGIN_UI'],
        ['Verify empty Login tap sets error "Enter Email or Phone Number"', 'Leave etEmailOrPhone empty and tap btnLogin.', 'email=""', 'tilEmailOrPhone displays "Enter Email or Phone Number".', 'AND-029', 'TC_LOGIN_EMPTY_EMAIL'],
        ['Verify empty Password tap sets error "Enter Password"', 'Enter email, leave etPassword empty, tap btnLogin.', 'password=""', 'tilPassword displays "Enter Password".', 'AND-030', 'TC_LOGIN_EMPTY_PASS'],
        ['Verify whitespace-only email triggers "Enter Email or Phone Number"', 'Enter "   " in etEmailOrPhone and tap btnLogin.', 'email="   "', 'tilEmailOrPhone displays required error.', 'AND-031', 'TC_LOGIN_WHITESPACE'],
        ['Verify invalid email format with @ opens "Invalid Email/Phone" dialog', 'Enter "bad@email" + password and tap btnLogin.', 'email="bad@email"', 'Dialog "Invalid Email/Phone" shows; tap OK dismisses.', 'AND-032', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify email missing local part "@domain.com" triggers Invalid Email dialog', 'Enter "@domain.com" + password and tap btnLogin.', 'email="@domain.com"', 'Dialog "Invalid Email/Phone" shows.', 'AND-033', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify email missing domain "user@" triggers Invalid Email dialog', 'Enter "user@" + password and tap btnLogin.', 'email="user@"', 'Dialog "Invalid Email/Phone" shows.', 'AND-034', 'TC_LOGIN_INVALID_EMAIL'],
        ['Verify numeric phone input converts to @greenroute.app without email dialog', 'Enter "9876543210" + password and tap btnLogin.', 'phone="9876543210"', 'No "Invalid Email/Phone" dialog; proceeds to Firebase Auth.', 'AND-035', 'TC_LOGIN_PHONE_FORMAT'],
        ['Verify password visibility toggle reveals and hides password text', 'Type password and tap TextInputLayout end-icon toggle.', 'Toggle icon', 'Password input switches visibility cleanly.', 'AND-036', 'TC_LOGIN_PASS_TOGGLE'],
        ['Verify cbRememberMe toggles checked/unchecked state', 'Tap cbRememberMe twice.', 'cbRememberMe', 'Checked attribute flips cleanly.', 'AND-037', 'TC_LOGIN_REMEMBER_ME'],
        ['Verify tapping tvCreateAccount navigates to RegisterActivity', 'Tap id/tvCreateAccount.', 'Tap link', 'Current activity transitions to .RegisterActivity.', 'AND-038', 'TC_LOGIN_TO_REGISTER'],
        ['Verify Back from RegisterActivity returns cleanly to LoginActivity', 'From RegisterActivity press Android Back.', 'Back key', 'Returns to .LoginActivity.', 'AND-039', 'TC_LOGIN_TO_REGISTER'],
        ['Verify tapping tvForgotPassword opens "Reset Your Password" dialog', 'Tap id/tvForgotPassword.', 'Tap Forgot', 'MaterialAlertDialog "Reset Your Password" displays.', 'AND-040', 'TC_LOGIN_FORGOT_DIALOG'],
        ['Verify Forgot Password dialog has input, Continue, and Cancel buttons', 'Inspect dialog buttons in Reset Your Password.', 'Dialog open', 'Input hint "Enter email or phone number", Continue, Cancel visible.', 'AND-041', 'TC_LOGIN_FORGOT_DIALOG'],
        ['Verify Forgot Password dialog cancels cleanly', 'Tap Cancel in Reset Your Password dialog.', 'Tap Cancel', 'Dialog dismisses back to LoginActivity.', 'AND-042', 'TC_LOGIN_FORGOT_DIALOG'],
        ['Verify Forgot Password dialog converts numeric phone and sends reset', 'Enter email/phone in dialog and tap Continue.', 'Reset submit', 'Calls sendPasswordResetEmail without crash.', 'AND-043', 'TC_LOGIN_FORGOT_SUBMIT'],
        ['Verify Passkey button opens "Passkey sign-in isn\'t available yet" dialog', 'Tap id/btnPasskeyLogin.', 'Tap Passkey', 'Dialog shows title, "Use Google", "Use Password", "Cancel".', 'AND-044', 'TC_LOGIN_PASSKEY_DIALOG'],
        ['Verify Passkey dialog "Use Password" focuses etEmailOrPhone', 'Tap "Use Password" in Passkey dialog.', 'Tap Use Password', 'Dialog closes and etEmailOrPhone gains focus.', 'AND-045', 'TC_LOGIN_PASSKEY_DIALOG'],
        ['Verify Passkey dialog "Cancel" dismisses cleanly', 'Open Passkey dialog and tap "Cancel".', 'Tap Cancel', 'Dialog closes cleanly.', 'AND-046', 'TC_LOGIN_PASSKEY_DIALOG'],
        ['Verify Passkey dialog "Use Google" triggers Google Sign-In intent', 'Open Passkey dialog and tap "Use Google".', 'Tap Use Google', 'Triggers Google Sign-In flow cleanly.', 'AND-047', 'TC_LOGIN_GOOGLE_FLOW'],
        ['Verify wrong credentials show "Authentication Failed" dialog', 'Submit unknown email + wrong password and wait.', 'Invalid creds', 'Dialog "Authentication Failed" / "Incorrect email/phone or password. Please try again." appears.', 'AND-048', 'TC_LOGIN_INVALID_CREDS'],
        ['Verify tapping OK dismisses "Authentication Failed" dialog', 'Tap "OK" on Authentication Failed dialog.', 'Tap OK', 'Dialog closes and Login inputs remain accessible.', 'AND-049', 'TC_LOGIN_INVALID_CREDS'],
        ['Verify loading indicator layoutLoginLoading shows during auth', 'Submit credentials and check progress state.', 'isAuthenticating', 'Buttons disable and loading indicator activates.', 'AND-050', 'TC_LOGIN_INVALID_CREDS'],
        ['Verify 4 failed login attempts do not trigger account lockout', 'Submit invalid credentials 4 times and dismiss OK.', '4 failures', '4th attempt shows Authentication Failed, not Lockout.', 'AND-051', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify 5th consecutive failed attempt shows "Account Temporarily Locked"', 'Submit 5th invalid attempt.', '5 failures', 'Dialog "Account Temporarily Locked" (60 seconds) appears.', 'AND-052', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify subsequent login attempt during lockout shows "Lockout Active"', 'Dismiss lock dialog and tap btnLogin immediately.', 'During lockout', 'Dialog "Lockout Active" shows remaining seconds.', 'AND-053', 'TC_LOGIN_RATE_LIMIT'],
        ['Verify lockout expires automatically after 60 seconds', 'Wait 60s and retry login.', 'After 60s', 'Lockout dialog no longer blocks login attempt.', 'AND-054', 'TC_LOGIN_LOCKOUT_EXPIRY'],
        ['Verify Google Sign-In button launches Google Sign-In picker/client', 'Tap btnGoogleLogin.', 'Tap Google', 'Google Sign-In activity/dialog initiates without crash.', 'AND-055', 'TC_LOGIN_GOOGLE_FLOW'],
        ['Verify offline network login triggers "No Internet Connection" dialog', 'Disable Wi-Fi/Data via ADB/Appium and tap btnLogin.', 'Offline', 'Dialog "No Internet Connection" displays cleanly.', 'AND-056', 'TC_LOGIN_OFFLINE'],
        ['Verify offline Forgot Password triggers "No Internet Connection" dialog', 'While offline tap tvForgotPassword.', 'Offline', 'Dialog "No Internet Connection" displays cleanly.', 'AND-057', 'TC_LOGIN_OFFLINE'],
        ['Verify valid user login authenticates and navigates to HomeActivity', 'Sign in with valid QA Firebase user.', 'Valid creds', 'imgLoginSuccessCheck animates and transitions to .HomeActivity.', 'AND-058', 'TC_LOGIN_VALID_AUTH'],
        ['Verify Remember Me persists credentials across LoginActivity relaunch', 'Log in with cbRememberMe checked, relaunch LoginActivity.', 'RememberMe=true', 'Saved identifier/auto-login behaves per AuthPreferences.', 'AND-059', 'TC_LOGIN_VALID_AUTH'],
        ['Verify SQLi/XSS payloads in etEmailOrPhone do not crash LoginActivity', 'Enter "\' OR 1=1 --" and submit.', 'Malicious string', 'Handled safely with standard error dialog.', 'AND-060', 'TC_LOGIN_SECURITY_INPUTS'],
        ['Verify long 250-char email input does not crash LoginActivity', 'Enter 250-char string into etEmailOrPhone.', '250 chars', 'UI remains responsive without crash.', 'AND-061', 'TC_LOGIN_SECURITY_INPUTS'],
        ['Verify logo floating animation cardAppIcon renders smoothly', 'Inspect cardAppIcon on LoginActivity.', 'cardAppIcon', 'Logo card stays visible without obstructing inputs.', 'AND-062', 'TC_LOGIN_UI'],
        ['Verify keyboard IME next/done works between etEmailOrPhone and etPassword', 'Press IME next on email field.', 'IME action', 'Focus moves or soft keyboard dismisses cleanly.', 'AND-063', 'TC_LOGIN_UI'],
        ['Verify LoginActivity handles orientation/config changes cleanly', 'Rotate or background/foreground LoginActivity.', 'Lifecycle', 'No crash or lost view hierarchy.', 'AND-064', 'TC_LOGIN_UI'],
        ['Verify error cleared on tilEmailOrPhone after valid input', 'Trigger empty error, type email, tap Login.', 'Error clear', 'tilEmailOrPhone error clears.', 'AND-065', 'TC_LOGIN_EMPTY_PASS'],
      ],
    },

    // =========================================================================
    // 3. REGISTRATION 3-STEP WIZARD (RegisterActivity) - 45 cases
    // =========================================================================
    {
      module: 'Authentication - Register',
      subModule: '3-Step Registration Wizard',
      activity: '.RegisterActivity',
      type: 'Functional',
      priority: 'Critical',
      pre: 'User navigates to RegisterActivity from LoginActivity.',
      cases: [
        ['Verify RegisterActivity renders Step 1..3 badges and header', 'Open RegisterActivity.', 'tvStep1Badge..3', 'Title and 3 step badges render.', 'AND-066', 'TC_REG_UI'],
        ['Verify Email verification method is selected by default', 'Inspect rbMethodEmail and layoutEmailFields.', 'Default=EMAIL', 'rbMethodEmail checked; layoutEmailFields visible.', 'AND-067', 'TC_REG_UI'],
        ['Verify switching to Phone method reveals layoutPhoneFields & hides email', 'Tap cardMethodPhone / rbMethodPhone.', 'Method=PHONE', 'layoutPhoneFields and btnSendOtp visible; layoutEmailFields hidden.', 'AND-068', 'TC_REG_METHOD_SWITCH'],
        ['Verify country code dropdown actvCountryCode defaults to +91', 'Switch to Phone method and inspect actvCountryCode.', 'actvCountryCode', 'Text displays "+91" and dropdown lists country codes.', 'AND-069', 'TC_REG_METHOD_SWITCH'],
        ['Verify switching back to Email method restores email fields', 'Tap cardMethodEmail / rbMethodEmail.', 'Method=EMAIL', 'layoutEmailFields and btnCreateAccount visible again.', 'AND-070', 'TC_REG_METHOD_SWITCH'],
        ['Verify tvToLogin link returns to LoginActivity', 'Tap id/tvToLogin.', 'Tap link', 'Navigates back to .LoginActivity.', 'AND-071', 'TC_REG_TO_LOGIN'],
        ['Verify empty Email create account click validates etRegEmail', 'Leave etRegEmail blank and tap btnCreateAccount.', 'email=""', 'tilRegEmail shows validation error.', 'AND-072', 'TC_REG_EMAIL_VALIDATION'],
        ['Verify invalid email format triggers validation on RegisterActivity', 'Enter "bad@email" and tap btnCreateAccount.', 'email="bad@email"', 'Shows invalid email error/dialog.', 'AND-073', 'TC_REG_EMAIL_VALIDATION'],
        ['Verify empty password triggers validation on RegisterActivity', 'Enter valid email, leave etRegPassword blank, tap btnCreateAccount.', 'pass=""', 'tilRegPassword shows required error.', 'AND-074', 'TC_REG_EMAIL_VALIDATION'],
        ['Verify weak (<8 chars) password triggers validation / weak password dialog', 'Enter "Abc1!" in etRegPassword and tap btnCreateAccount.', 'pass="Abc1!"', 'Rejects password under 8 characters.', 'AND-075', 'TC_REG_PASS_STRENGTH'],
        ['Verify mismatched confirm password triggers mismatch error', 'Enter "StrongPass1!" and "StrongPass2!", tap btnCreateAccount.', 'Mismatch', 'tilRegConfirmPassword flags mismatch error.', 'AND-076', 'TC_REG_PASS_MISMATCH'],
        ['Verify PasswordStrength layout becomes visible when typing password', 'Type into etRegPassword and inspect layoutPasswordStrength.', 'Typing', 'layoutPasswordStrength and progressPasswordStrength become visible.', 'AND-077', 'TC_REG_PASS_STRENGTH'],
        ['Verify tvPasswordStrengthLabel updates Weak -> Medium -> Strong', 'Type "abc", "Abcdefgh", "Abcdef1!" sequentially.', 'Strength levels', 'Label & progress bar update for Weak, Medium, Strong.', 'AND-078', 'TC_REG_PASS_STRENGTH'],
        ['Verify 5 password requirement checks update dynamically', 'Inspect tvCheckMinLength, Uppercase, Lowercase, Number, Special.', 'Criteria checks', 'All 5 indicators respond to typed characters.', 'AND-079', 'TC_REG_PASS_STRENGTH'],
        ['Verify empty phone OTP send validates etRegPhone', 'Switch to Phone method, leave etRegPhone blank, tap btnSendOtp.', 'phone=""', 'tilRegPhone displays error.', 'AND-080', 'TC_REG_PHONE_VALIDATION'],
        ['Verify short/invalid phone number rejected before OTP send', 'Enter "123" in etRegPhone and tap btnSendOtp.', 'phone="123"', 'tilRegPhone / dialog rejects invalid phone length.', 'AND-081', 'TC_REG_PHONE_VALIDATION'],
        ['Verify Step 2 Email UI displays notice and Refresh Verification button', 'Submit valid new Email step to enter Step 2 (or inspect Step 2 layout).', 'Step 2 Email', 'layoutStep2Email, tvEmailSentNotice, btnRefreshVerification visible.', 'AND-082', 'TC_REG_STEP2_EMAIL'],
        ['Verify existing email on Register shows "Account Already Exists" dialog', 'Attempt to register an already-existing Firebase email.', 'Existing email', 'Dialog "Account Already Exists" with Sign In & Forgot Password shows.', 'AND-083', 'TC_REG_DUPLICATE_EMAIL'],
        ['Verify "Account Already Exists" Sign In button routes to Login', 'Tap "Sign In" inside duplicate email dialog.', 'Tap Sign In', 'Navigates to .LoginActivity.', 'AND-084', 'TC_REG_DUPLICATE_EMAIL'],
        ['Verify Step 2 Phone UI has 6 OTP digit boxes (etOtp1..6)', 'Verify activity_register OTP box IDs & focus progression.', 'etOtp1..6', '6 OTP EditTexts and btnVerifyOtp / btnResendOtp / tvOtpTimer present.', 'AND-085', 'TC_REG_OTP_LAYOUT'],
        ['Verify Step 3 Profile setup layout contains username, age, city, country, gender, terms', 'Inspect Step 3 views (etProfileUsername, Age, City, Country, actvGender, cbAcceptTerms).', 'layoutStep3', 'All Step 3 inputs and btnFinishRegistration present.', 'AND-086', 'TC_REG_STEP3_LAYOUT'],
        ['Verify Step 3 profile picture camera badge opens bottom sheet', 'Inspect layout_profile_picture_bottom_sheet options.', 'BottomSheet', 'btnOptionCamera, btnOptionGallery, btnOptionRemove present.', 'AND-087', 'TC_REG_STEP3_LAYOUT'],
        ['Verify creating new email account transitions to Step 2 and cleans up', 'Register disposable email, verify Step 2 email screen, clean up user.', 'New QA email', 'Firebase Auth account created and Step 2 shown.', 'AND-088', 'TC_REG_STEP2_EMAIL'],
        ['Verify offline registration shows "No Internet Connection" dialog', 'Attempt registration while device offline.', 'Offline', 'Dialog "No Internet Connection" displays cleanly.', 'AND-089', 'TC_REG_OFFLINE'],
        ['Verify RegisterActivity password fields toggle visibility cleanly', 'Toggle eye icons on etRegPassword and etRegConfirmPassword.', 'Toggle eyes', 'Both password fields toggle mask independently.', 'AND-090', 'TC_REG_UI'],
        ['Verify RegisterActivity handles Back button cleanly', 'Press Android Back on RegisterActivity.', 'Back key', 'Closes RegisterActivity cleanly.', 'AND-091', 'TC_REG_TO_LOGIN'],
        ['Verify Step 1 radio cards cardMethodEmail & cardMethodPhone respond to tap', 'Tap card containers directly.', 'Card tap', 'Switches active verification method.', 'AND-092', 'TC_REG_METHOD_SWITCH'],
        ['Verify actvCountryCode dropdown lists multiple international prefixes', 'Tap actvCountryCode and inspect options.', 'Dropdown', '+91, +1, +44, +61, +971, +65, +49, +33 supported.', 'AND-093', 'TC_REG_METHOD_SWITCH'],
        ['Verify special chars in password trigger Strong criteria check', 'Type "Abcdef1@" in etRegPassword.', 'Special char', 'tvCheckSpecial marks requirement met.', 'AND-094', 'TC_REG_PASS_STRENGTH'],
        ['Verify confettiView celebration view exists for Step 3 completion', 'Verify activity_register confettiView resource.', 'confettiView', 'ConfettiView declared in layout.', 'AND-095', 'TC_REG_STEP3_LAYOUT'],
        ['Verify Refresh Verification button is clickable in Step 2 Email', 'Tap btnRefreshVerification in Step 2 Email.', 'Tap refresh', 'Checks email verification status without crash.', 'AND-096', 'TC_REG_STEP2_EMAIL'],
        ['Verify Step 1 email whitespace trimmed automatically', 'Enter " qa@greenroute.app " with spaces.', 'Whitespace', 'Trimmed before validation/auth.', 'AND-097', 'TC_REG_EMAIL_VALIDATION'],
        ['Verify empty Step 1 confirm password flags error', 'Fill email & valid password, leave confirm blank, tap Create Account.', 'confirm=""', 'tilRegConfirmPassword displays error.', 'AND-098', 'TC_REG_PASS_MISMATCH'],
        ['Verify RegisterActivity scrolls cleanly on smaller viewports', 'Scroll RegisterActivity ScrollView vertically.', 'Scroll', 'All fields including tvToLogin remain reachable.', 'AND-099', 'TC_REG_UI'],
        ['Verify RegisterActivity preserves form inputs during background/resume', 'Background app briefly on RegisterActivity and return.', 'onResume', 'Typed email/method remains intact.', 'AND-100', 'TC_REG_UI'],
        ['Verify RegisterActivity clears previous errors on valid retry', 'Trigger validation error then enter valid email.', 'Error clear', 'tilRegEmail error clears cleanly.', 'AND-101', 'TC_REG_EMAIL_VALIDATION'],
        ['Verify phone method hides email error cleanly when switched', 'Trigger email error then switch to Phone method.', 'Method switch', 'Phone fields display cleanly.', 'AND-102', 'TC_REG_METHOD_SWITCH'],
        ['Verify btnCreateAccount disables during Firebase signup request', 'Submit valid email registration and check state.', 'Loading', 'Prevents duplicate rapid taps.', 'AND-103', 'TC_REG_STEP2_EMAIL'],
        ['Verify RegisterActivity uses proper Material TextInputLayouts', 'Inspect tilRegEmail, tilRegPassword, tilRegConfirmPassword.', 'Material TIL', 'All 3 TextInputLayouts render properly.', 'AND-104', 'TC_REG_UI'],
        ['Verify Step 2 Email displays target email in tvEmailSentNotice', 'Reach Step 2 Email and inspect tvEmailSentNotice text.', 'tvEmailSentNotice', 'Notice references the registered email address.', 'AND-105', 'TC_REG_STEP2_EMAIL'],
        ['Verify Step 2 Resend OTP timer countdown text initializes', 'Verify tvOtpTimer and btnResendOtp IDs.', 'Step 2 Phone', 'OTP timer and resend controls configured.', 'AND-106', 'TC_REG_OTP_LAYOUT'],
        ['Verify RegisterActivity handles orientation/keyboard resize cleanly', 'Open soft keyboard on etRegEmail and inspect layout.', 'IME resize', 'Inputs remain visible above keyboard.', 'AND-107', 'TC_REG_UI'],
        ['Verify duplicate account dialog "Forgot Password" opens reset flow', 'Tap "Forgot Password" inside Account Already Exists dialog.', 'Tap Forgot', 'Opens Forgot Password dialog cleanly.', 'AND-108', 'TC_REG_DUPLICATE_EMAIL'],
        ['Verify duplicate account dialog "Cancel" keeps user on Step 1', 'Tap "Cancel" inside Account Already Exists dialog.', 'Tap Cancel', 'Closes dialog and keeps Step 1 visible.', 'AND-109', 'TC_REG_DUPLICATE_EMAIL'],
        ['Verify RegisterActivity logs zero fatal exceptions across Step 1-2', 'Run full Step 1-2 flow and check logcat.', 'Logcat', 'Zero FATAL EXCEPTION entries.', 'AND-110', 'TC_NO_CRASH_LOGCAT'],
      ],
    },

    // =========================================================================
    // 4. MAIN DASHBOARD & ROUTE PLANNER (MainActivity) - 45 cases
    // =========================================================================
    {
      module: 'Dashboard & Route Planner',
      subModule: 'MainActivity Eco Routing',
      activity: '.MainActivity',
      type: 'Integration',
      priority: 'Critical',
      pre: 'MainActivity is launched on Android device/emulator.',
      cases: [
        ['Verify MainActivity renders GreenRoute logo, title, and tagline', 'Open MainActivity.', 'activity_dashboard', 'imgLogo, tvAppName ("GreenRoute"), tvTagline visible.', 'AND-111', 'TC_MAIN_UI'],
        ['Verify greeting tvGreeting and question tvQuestion render', 'Inspect tvGreeting and tvQuestion.', 'layoutGreeting', 'Greeting and prompt text render cleanly.', 'AND-112', 'TC_MAIN_UI'],
        ['Verify From etSource and To etDestination inputs render in cardSearch', 'Inspect etSource and etDestination.', 'cardSearch', 'Both location EditTexts are visible and editable.', 'AND-113', 'TC_MAIN_UI'],
        ['Verify Swap button btnSwap and Current Location btnCurrentLocation render', 'Inspect btnSwap and btnCurrentLocation.', 'Controls', 'Both buttons visible and clickable.', 'AND-114', 'TC_MAIN_UI'],
        ['Verify Vehicle dropdown actVehicle renders with 5 transport modes', 'Tap actVehicle and inspect options.', 'actVehicle', 'Car, Bike, Bus, Cycle, Walk options available.', 'AND-115', 'TC_MAIN_VEHICLES'],
        ['Verify Find Green Route btnRoute, View Map btnMap, Navigate btnViewRoute render', 'Inspect action buttons on MainActivity.', 'Buttons', 'All 3 primary/secondary action buttons visible.', 'AND-116', 'TC_MAIN_UI'],
        ['Verify BottomNavigationView displays all 5 tabs', 'Inspect bottomNavigation menu items.', 'bottomNavigation', 'Dashboard, Eco Analytics, History, Settings, Profile tabs visible.', 'AND-117', 'TC_MAIN_NAVBAR'],
        ['Verify empty Source tap on btnRoute shows toast warning', 'Leave etSource blank, tap btnRoute.', 'source=""', 'Toast "Please enter or select your starting location." shown; routeResultCard hidden.', 'AND-118', 'TC_MAIN_VALIDATION'],
        ['Verify empty Destination tap on btnRoute shows toast warning', 'Enter "Chennai" in etSource, leave etDestination blank, tap btnRoute.', 'dest=""', 'Toast "Please enter or select your destination." shown.', 'AND-119', 'TC_MAIN_VALIDATION'],
        ['Verify identical Source and Destination shows validation toast', 'Enter "Chennai" in both etSource and etDestination, tap btnRoute.', 'Same place', 'Toast "Starting point and destination cannot be the same." shown.', 'AND-120', 'TC_MAIN_VALIDATION'],
        ['Verify tapping btnSwap exchanges etSource and etDestination text', 'Enter "Chennai" & "Tambaram" and tap btnSwap.', 'Swap', 'etSource becomes "Tambaram" and etDestination becomes "Chennai".', 'AND-121', 'TC_MAIN_SWAP'],
        ['Verify swapping clears previous routeResultCard', 'Calculate route, then tap btnSwap.', 'Swap after calc', 'routeResultCard hides cleanly.', 'AND-122', 'TC_MAIN_SWAP'],
        ['Verify calculating route displays routeResultCard with metrics', 'Enter "Chennai" & "Tambaram", select Car, tap btnRoute.', 'Chennai->Tambaram', 'routeResultCard becomes visible showing distance, duration, cost, emission.', 'AND-123', 'TC_MAIN_ROUTE_CALC'],
        ['Verify routeResultCard displays tvDistance and tvDuration', 'Inspect id/tvDistance and id/tvDuration.', 'Route result', 'Non-empty km distance and travel time shown.', 'AND-124', 'TC_MAIN_ROUTE_CALC'],
        ['Verify routeResultCard displays tvFuel and tvCost', 'Inspect id/tvFuel and id/tvCost.', 'Route result', 'Fuel liters and ₹ fuel cost shown.', 'AND-125', 'TC_MAIN_ROUTE_CALC'],
        ['Verify routeResultCard displays tvEmission and tvScore', 'Inspect id/tvEmission and id/tvScore.', 'Route result', 'Carbon emission (kg) and Eco Score displayed.', 'AND-126', 'TC_MAIN_ROUTE_CALC'],
        ['Verify routeResultCard displays tvEcoBadge and AI recommendation', 'Inspect id/tvEcoBadge and id/tvRecommendation.', 'Route result', 'Eco badge and recommendation card render.', 'AND-127', 'TC_MAIN_ROUTE_CALC'],
        ['Verify switching actVehicle from Car to Cycle recalculates 0.0 emission', 'After Car route displays, select "Cycle" in actVehicle.', 'Vehicle=Cycle', 'tvEmission updates to 0.00 kg / zero emission.', 'AND-128', 'TC_MAIN_VEHICLE_RECALC'],
        ['Verify switching actVehicle to Walk shows zero fuel and zero emission', 'Select "Walk" in actVehicle.', 'Vehicle=Walk', 'tvFuel and tvEmission reflect zero emission walking mode.', 'AND-129', 'TC_MAIN_VEHICLE_RECALC'],
        ['Verify switching actVehicle to Bike and Bus updates metrics live', 'Select "Bike" then "Bus" in actVehicle.', 'Vehicle=Bike/Bus', 'Distance/cost/emission update per vehicle factor.', 'AND-130', 'TC_MAIN_VEHICLE_RECALC'],
        ['Verify editing etSource text clears visible routeResultCard', 'Modify text in etSource after route calculation.', 'Text edit', 'routeResultCard clears to prevent stale metrics.', 'AND-131', 'TC_MAIN_SWAP'],
        ['Verify btnViewRoute with empty inputs warns user', 'Clear etSource and tap btnViewRoute.', 'Empty inputs', 'Toast "Please enter Source and Destination" shows.', 'AND-132', 'TC_MAIN_VALIDATION'],
        ['Verify btnMap launches MapActivity with source & destination extras', 'Enter "Chennai" & "Tambaram" and tap btnMap.', 'Tap View Map', 'Current activity transitions to .MapActivity with tvMapInfo.', 'AND-133', 'TC_MAIN_TO_MAP'],
        ['Verify btnCurrentLocation resolves mock GPS location into etSource', 'Set mock GPS (13.0827, 80.2707), grant permission, tap btnCurrentLocation.', 'Mock GPS', 'etSource populates with geocoded address or coordinates.', 'AND-134', 'TC_MAIN_GPS'],
        ['Verify FloatingAIAssistant overlay view mounts on MainActivity', 'Inspect FloatingAIAssistant on MainActivity.', 'FAB AI', 'Floating AI widget is visible without blocking btnRoute.', 'AND-135', 'TC_MAIN_AI_FAB'],
        ['Verify tapping FloatingAIAssistant opens AI options / assistant', 'Tap FloatingAIAssistant view on MainActivity.', 'Tap AI FAB', 'AI assistant menu/sheet or activity opens cleanly.', 'AND-136', 'TC_MAIN_AI_FAB'],
        ['Verify DashboardActivity callbacks (onRouteHistory) open HistoryActivity', 'Verify FloatingAIAssistant Route History action.', 'onRouteHistory', 'Opens .HistoryActivity cleanly.', 'AND-137', 'TC_MAIN_NAVBAR'],
        ['Verify NavigationActivity exported launch works cleanly', 'Launch .NavigationActivity directly.', 'NavigationActivity', 'Activity launches without crash.', 'AND-138', 'TC_MAIN_MAP_NAV'],
        ['Verify MapActivity displays tvMapInfo, fabTrafficToggle, btnNavigate, btnBack', 'Open MapActivity and inspect controls.', 'activity_map', 'Map container and all 4 controls render.', 'AND-139', 'TC_MAIN_TO_MAP'],
        ['Verify MapActivity fabTrafficToggle toggles traffic layer state', 'Tap id/fabTrafficToggle on MapActivity.', 'Tap Traffic FAB', 'Traffic toggle updates cleanly without crash.', 'AND-140', 'TC_MAIN_TO_MAP'],
        ['Verify MapActivity btnBack returns cleanly to MainActivity', 'Tap id/btnBack on MapActivity.', 'Tap Back', 'Finishes MapActivity and returns to MainActivity.', 'AND-141', 'TC_MAIN_TO_MAP'],
        ['Verify custom petrol price from Settings updates MainActivity tvCost', 'Set custom petrol price in Settings, return and recalculate.', 'Custom fuel', 'MainActivity recalculates cost using saved price.', 'AND-142', 'TC_MAIN_SETTINGS_SYNC'],
        ['Verify default vehicle from Settings applies on MainActivity', 'Change default vehicle in Settings and inspect MainActivity.', 'Default vehicle', 'MainActivity syncs saved vehicle preference.', 'AND-143', 'TC_MAIN_SETTINGS_SYNC'],
        ['Verify PlaceAutocompleteHelper suggests landmarks on typing', 'Type "Chen" into etSource and observe dropdown.', 'Autocomplete', 'Place suggestions appear cleanly without crash.', 'AND-144', 'TC_MAIN_ROUTE_CALC'],
        ['Verify Landmark dictionary resolves Saveetha School of Engineering', 'Enter "Saveetha School of Engineering" -> "Poonamallee" and calculate.', 'SSE->Poonamallee', 'Calculates valid distance (~12 km) cleanly.', 'AND-145', 'TC_MAIN_ROUTE_CALC'],
        ['Verify calculating route saves trip to Firestore when authenticated', 'Calculate route while logged in and check HistoryActivity.', 'Auth trip save', 'Saved route appears in HistoryActivity.', 'AND-146', 'TC_MAIN_FIRESTORE_SYNC'],
        ['Verify duplicate rapid btnRoute taps do not create duplicate saves', 'Tap btnRoute twice for identical route.', 'Duplicate guard', 'lastSavedRouteKey throttles duplicate Firestore writes.', 'AND-147', 'TC_MAIN_ROUTE_CALC'],
        ['Verify MainActivity bottomNavigation stays anchored on scroll', 'Scroll MainActivity ScrollView down to routeResultCard.', 'Scroll', 'bottomNavigation remains visible and clickable.', 'AND-148', 'TC_MAIN_NAVBAR'],
        ['Verify MainActivity handles unresolvable gibberish destination gracefully', 'Enter "zzzz9999xxxx" and tap btnRoute.', 'Unknown place', 'Shows friendly error toast without crash.', 'AND-149', 'TC_MAIN_VALIDATION'],
        ['Verify whitespace-only Source/Dest trimmed before validation', 'Enter "   " in etSource and tap btnRoute.', 'Whitespace', 'Prompts for starting location.', 'AND-150', 'TC_MAIN_VALIDATION'],
        ['Verify MainActivity handles activity_main legacy views compatibility', 'Inspect shared IDs across Dashboard/MainActivity.', 'Layout IDs', 'All expected Dashboard IDs resolve.', 'AND-151', 'TC_MAIN_UI'],
        ['Verify MainActivity resumes cleanly after returning from History', 'Navigate Main -> History -> Dashboard tab.', 'Lifecycle', 'Dashboard state and selected tab restore properly.', 'AND-152', 'TC_MAIN_NAVBAR'],
        ['Verify MainActivity handles permission denied gracefully on GPS tap', 'Deny location permission and tap btnCurrentLocation.', 'Permission denied', 'Shows location permission toast without crash.', 'AND-153', 'TC_MAIN_GPS'],
        ['Verify MainActivity handles case-insensitive same-place check', 'Enter "chennai" and "CHENNAI" and tap btnRoute.', 'Case insensitive', 'Rejects same origin & destination.', 'AND-154', 'TC_MAIN_VALIDATION'],
        ['Verify MainActivity logs zero fatal errors during full routing flow', 'Run routing flow and check logcat.', 'Logcat', 'Zero FATAL EXCEPTION entries.', 'AND-155', 'TC_NO_CRASH_LOGCAT'],
      ],
    },

    // =========================================================================
    // 5. TRAVEL HISTORY & EXPORT (HistoryActivity) - 45 cases
    // =========================================================================
    {
      module: 'Travel History & Export',
      subModule: 'HistoryActivity & BottomSheets',
      activity: '.HistoryActivity',
      type: 'Functional',
      priority: 'High',
      pre: 'HistoryActivity is open.',
      cases: [
        ['Verify HistoryActivity renders toolbarHistory, search bar, and RecyclerView', 'Navigate to HistoryActivity via bottom nav.', 'activity_history', 'toolbarHistory, etSearchHistory, rvHistory visible.', 'AND-156', 'TC_HIST_UI'],
        ['Verify bottomNavigation highlights nav_history tab active', 'Inspect bottomNavigation on HistoryActivity.', 'nav_history', 'History tab selected.', 'AND-157', 'TC_HIST_UI'],
        ['Verify swipeRefreshHistory pull-to-refresh reloads trips', 'Perform swipe-down gesture on swipeRefreshHistory.', 'Swipe down', 'Refreshes trip list cleanly without crash.', 'AND-158', 'TC_HIST_REFRESH'],
        ['Verify etSearchHistory filters displayed trip cards', 'Type destination or vehicle text into etSearchHistory.', 'Search text', 'RecyclerView filters matching trips dynamically.', 'AND-159', 'TC_HIST_SEARCH'],
        ['Verify clearing etSearchHistory restores full trip list', 'Clear text in etSearchHistory.', 'Empty query', 'All trips reappear.', 'AND-160', 'TC_HIST_SEARCH'],
        ['Verify search is case-insensitive in HistoryActivity', 'Search lowercase vs uppercase query.', 'Case check', 'Matching count remains identical.', 'AND-161', 'TC_HIST_SEARCH'],
        ['Verify trip item card displays vehicle, date, source, destination, stats', 'Inspect item_trip card views.', 'item_trip', 'tvTripVehicle, Source, Destination, Distance, Emission, EcoScore visible.', 'AND-162', 'TC_HIST_UI'],
        ['Verify tapping toolbar Export menu opens Smart Export BottomSheet', 'Tap export icon in toolbarHistory.', 'action_export', 'layout_export_smart_bottom_sheet opens with tvSheetTitle.', 'AND-163', 'TC_HIST_EXPORT_SHEET'],
        ['Verify Smart Export sheet displays all 6 export filter radio options', 'Inspect rgExportType radio buttons.', 'rgExportType', 'Entire History, Today, This Month, Custom Date, By Vehicle, Selected Trips visible.', 'AND-164', 'TC_HIST_EXPORT_SHEET'],
        ['Verify selecting "By Vehicle" reveals spVehicleFilter spinner', 'Tap rbByVehicle in Smart Export sheet.', 'rbByVehicle', 'layoutVehicleFilter and spVehicleFilter become visible.', 'AND-165', 'TC_HIST_EXPORT_SHEET'],
        ['Verify selecting "Custom Date" reveals From/To date picker buttons', 'Tap rbCustomDate in Smart Export sheet.', 'rbCustomDate', 'btnFromDate and btnToDate become visible.', 'AND-166', 'TC_HIST_EXPORT_SHEET'],
        ['Verify tapping btnFromDate opens Android DatePickerDialog', 'Tap btnFromDate and cancel/confirm.', 'DatePicker', 'DatePickerDialog opens cleanly.', 'AND-167', 'TC_HIST_EXPORT_SHEET'],
        ['Verify tapping btnExportCsvFormat exports CSV and shows success sheet', 'Tap btnExportCsvFormat in Smart Export sheet.', 'CSV export', 'Export completes or displays tvSuccessFormat / toast.', 'AND-168', 'TC_HIST_EXPORT_CSV'],
        ['Verify tapping btnExportPdfFormat generates PDF report', 'Tap btnExportPdfFormat in Smart Export sheet.', 'PDF export', 'ReportExporter generates PDF and shows success feedback.', 'AND-169', 'TC_HIST_EXPORT_PDF'],
        ['Verify Export Success sheet displays count, format, file location & Done', 'Inspect layout_export_success_bottom_sheet.', 'Success sheet', 'tvSuccessTripsCount, tvSuccessFormat, btnDoneExport, btnShareExportedFile work.', 'AND-170', 'TC_HIST_EXPORT_CSV'],
        ['Verify long-pressing or selecting cbSelectTrip activates selection mode', 'Tap cbSelectTrip on a trip card.', 'Selection mode', 'layoutSelectionBar and tvSelectionCount become visible.', 'AND-171', 'TC_HIST_SELECTION'],
        ['Verify btnSelectAll selects all visible trips in HistoryActivity', 'Tap id/btnSelectAll.', 'Select All', 'tvSelectionCount updates to total count.', 'AND-172', 'TC_HIST_SELECTION'],
        ['Verify btnClearSelection unchecks all selected trips', 'Tap id/btnClearSelection.', 'Clear Selection', 'Selection count resets to 0.', 'AND-173', 'TC_HIST_SELECTION'],
        ['Verify btnExportSelectedReport opens Smart Export for selected trips', 'Select a trip and tap btnExportSelectedReport.', 'Export Selected', 'Opens export/insights flow for selected trips.', 'AND-174', 'TC_HIST_SELECTION'],
        ['Verify btnCancelSelection exits selection mode cleanly', 'Tap id/btnCancelSelection.', 'Cancel Selection', 'layoutSelectionBar hides.', 'AND-175', 'TC_HIST_SELECTION'],
        ['Verify tapping a trip card opens Trip Insights bottom sheet', 'Tap an item_trip card.', 'Trip Insights', 'layout_trip_insights_bottom_sheet opens with CO2/Fuel/Money/EcoScore cards.', 'AND-176', 'TC_HIST_INSIGHTS'],
        ['Verify Trip Insights sheet displays detail breakdown fields', 'Inspect tvDetailTotalDistance, Duration, Fuel, Cost, Co2Saved.', 'Insights details', 'All detail rows render cleanly.', 'AND-177', 'TC_HIST_INSIGHTS'],
        ['Verify btnInsightsCancel dismisses Trip Insights bottom sheet', 'Tap id/btnInsightsCancel.', 'Close Insights', 'Bottom sheet dismisses back to HistoryActivity.', 'AND-178', 'TC_HIST_INSIGHTS'],
        ['Verify btnDeleteTrip prompts confirmation / deletes trip', 'Tap id/btnDeleteTrip on a trip card.', 'Delete trip', 'Removes trip cleanly with confirmation.', 'AND-179', 'TC_HIST_DELETE'],
        ['Verify HistoryActivity empty state handles 0 trips gracefully', 'Search non-existent text "ZZZZ_NO_TRIP_999".', '0 matches', 'Shows empty list cleanly without crash.', 'AND-180', 'TC_HIST_SEARCH'],
        ['Verify HistoryActivity toolbar navigation arrow finishes activity', 'Tap back arrow on toolbarHistory.', 'Nav back', 'Returns to previous activity.', 'AND-181', 'TC_HIST_UI'],
        ['Verify RecyclerView scrolls smoothly across multiple trip items', 'Scroll rvHistory down and up.', 'Scroll', 'Smooth scrolling without dropped frames or crash.', 'AND-182', 'TC_HIST_UI'],
        ['Verify Smart Export "Today" filter radio button selects cleanly', 'Tap rbToday in Smart Export sheet.', 'rbToday', 'rbToday checked cleanly.', 'AND-183', 'TC_HIST_EXPORT_SHEET'],
        ['Verify Smart Export "This Month" filter radio button selects cleanly', 'Tap rbThisMonth in Smart Export sheet.', 'rbThisMonth', 'rbThisMonth checked cleanly.', 'AND-184', 'TC_HIST_EXPORT_SHEET'],
        ['Verify Smart Export sheet dismisses on Back key', 'Open Smart Export sheet and press Android Back.', 'Back key', 'Sheet closes cleanly.', 'AND-185', 'TC_HIST_EXPORT_SHEET'],
        ['Verify Trip Insights PDF/CSV export buttons work when trips present', 'Inspect btnInsightsExportPdf and btnInsightsExportCsv.', 'Insights export', 'Buttons clickable and trigger export.', 'AND-186', 'TC_HIST_INSIGHTS'],
        ['Verify layout_export_bottom_sheet legacy actions respond cleanly', 'Verify btnExportPdf, btnExportCsv, btnCancelExport IDs.', 'Export sheet', 'Export actions configured properly.', 'AND-187', 'TC_HIST_EXPORT_SHEET'],
        ['Verify HistoryActivity handles unauthenticated guest state gracefully', 'Open HistoryActivity when user=null.', 'user=null', 'Displays fallback/empty message without crash.', 'AND-188', 'TC_HIST_GUEST'],
        ['Verify HistoryActivity updates onResume when returning from Dashboard', 'Add trip on Dashboard and switch to History tab.', 'onResume', 'Latest trip syncs into list.', 'AND-189', 'TC_HIST_REFRESH'],
        ['Verify search by vehicle name "Cycle" or "Car" filters trips', 'Type "Cycle" in etSearchHistory.', 'Search vehicle', 'Matching vehicle trips remain visible.', 'AND-190', 'TC_HIST_SEARCH'],
        ['Verify progressBarHistory hides once loading completes', 'Wait for HistoryActivity load completion.', 'Loading done', 'progressBarHistory is gone/not blocking UI.', 'AND-191', 'TC_HIST_UI'],
        ['Verify HistoryActivity handles Android Back key cleanly', 'Press Android Back on HistoryActivity.', 'Back key', 'Navigates back without crash.', 'AND-192', 'TC_HIST_UI'],
        ['Verify Export Success Done button closes sheet cleanly', 'Tap btnDoneExport on success sheet.', 'Tap Done', 'Returns to HistoryActivity.', 'AND-193', 'TC_HIST_EXPORT_CSV'],
        ['Verify Smart Export "Selected Trips" filter handles 0 selected gracefully', 'Tap rbSelectedTrips with 0 selected and try export.', '0 selected', 'Shows friendly toast/empty state instead of crash.', 'AND-194', 'TC_HIST_EXPORT_SHEET'],
        ['Verify HistoryActivity preserves search text across sheet open/close', 'Type query, open Smart Export, press Back.', 'State check', 'etSearchHistory retains query.', 'AND-195', 'TC_HIST_SEARCH'],
        ['Verify HistoryActivity bottomNavigation switches to Analytics/Profile/Settings', 'Tap other bottom nav tabs from HistoryActivity.', 'BottomNav', 'Transitions smoothly to target activities.', 'AND-196', 'TC_HIST_UI'],
        ['Verify HistoryActivity handles special characters in search query', 'Type "@#$%" into etSearchHistory.', 'Special chars', 'Zero crash; shows 0 results cleanly.', 'AND-197', 'TC_HIST_SEARCH'],
        ['Verify HistoryActivity item_trip recommendation text wraps cleanly', 'Inspect tvTripRecommendation on trip cards.', 'Text wrap', 'Text fits card bounds without overflow.', 'AND-198', 'TC_HIST_UI'],
        ['Verify HistoryActivity handles rapid SwipeRefresh triggers', 'Trigger swipe refresh twice consecutively.', 'Rapid refresh', 'Handles concurrent listeners safely.', 'AND-199', 'TC_HIST_REFRESH'],
        ['Verify HistoryActivity logs zero fatal errors in logcat', 'Run History interactions and inspect logcat.', 'Logcat', 'Zero FATAL EXCEPTION entries.', 'AND-200', 'TC_NO_CRASH_LOGCAT'],
      ],
    },

    // =========================================================================
    // 6. ECO ANALYTICS (AnalyticsActivity) - 25 cases
    // =========================================================================
    {
      module: 'Eco Analytics',
      subModule: 'AnalyticsActivity & Charts',
      activity: '.AnalyticsActivity',
      type: 'Integration',
      priority: 'High',
      pre: 'AnalyticsActivity is open.',
      cases: [
        ['Verify AnalyticsActivity displays title tvTitle and user tvUser', 'Open AnalyticsActivity.', 'activity_eco_analytics', 'tvTitle and tvUser render cleanly.', 'AND-201', 'TC_ANA_UI'],
        ['Verify KPI summary cards (Trips, Distance, CO2, Money) render', 'Inspect tvTripsCount, tvDistanceCount, tvCo2Saved, tvMoneyCount.', 'KPI cards', 'All 4 numeric KPI counters display.', 'AND-202', 'TC_ANA_UI'],
        ['Verify Eco Score badge tvEcoScoreBadge and tvBadge render', 'Inspect tvEcoScoreBadge and tvBadge.', 'Badges', 'Eco score rating and badge banner visible.', 'AND-203', 'TC_ANA_UI'],
        ['Verify Carbon Saved Trend chart chartCarbonSavedTrend renders', 'Inspect id/chartCarbonSavedTrend.', 'MPAndroidChart', 'Chart view renders with non-zero bounds.', 'AND-204', 'TC_ANA_CHARTS'],
        ['Verify Weekly Trips chart chartWeeklyTrips renders', 'Scroll to and inspect id/chartWeeklyTrips.', 'MPAndroidChart', 'Bar/line chart renders cleanly.', 'AND-205', 'TC_ANA_CHARTS'],
        ['Verify Monthly Distance chart chartMonthlyDistance renders', 'Scroll to and inspect id/chartMonthlyDistance.', 'MPAndroidChart', 'Chart renders cleanly.', 'AND-206', 'TC_ANA_CHARTS'],
        ['Verify Fuel Saved Breakdown chart chartFuelSavedBreakdown renders', 'Scroll to and inspect id/chartFuelSavedBreakdown.', 'MPAndroidChart', 'Chart renders cleanly.', 'AND-207', 'TC_ANA_CHARTS'],
        ['Verify Vehicle Usage chart chartVehicleUsage renders', 'Scroll to and inspect id/chartVehicleUsage.', 'MPAndroidChart', 'Pie/bar chart renders cleanly.', 'AND-208', 'TC_ANA_CHARTS'],
        ['Verify Eco Score Rating chart chartEcoScoreRating renders', 'Scroll to and inspect id/chartEcoScoreRating.', 'MPAndroidChart', 'Chart renders cleanly.', 'AND-209', 'TC_ANA_CHARTS'],
        ['Verify btnBackToolbar returns to previous activity', 'Tap id/btnBackToolbar.', 'Tap Back', 'Finishes AnalyticsActivity cleanly.', 'AND-210', 'TC_ANA_NAV'],
        ['Verify btnBackToHome returns user to Dashboard/Home', 'Scroll to bottom and tap id/btnBackToHome.', 'Tap Back Home', 'Navigates back cleanly.', 'AND-211', 'TC_ANA_NAV'],
        ['Verify AnalyticsActivity handles guest user with default metrics', 'Open AnalyticsActivity when unauthenticated.', 'user=null', 'Displays clean fallback values without NaN.', 'AND-212', 'TC_ANA_UI'],
        ['Verify AnalyticsActivity updates live when new trip is saved', 'Save trip on MainActivity and open AnalyticsActivity.', 'New trip', 'Trip/distance counters reflect updated history.', 'AND-213', 'TC_ANA_CHARTS'],
        ['Verify AnalyticsActivity scrolls smoothly through all 6 charts', 'Scroll from top to bottom on AnalyticsActivity.', 'Scroll', 'All 6 MPAndroidChart views render without lag/crash.', 'AND-214', 'TC_ANA_CHARTS'],
        ['Verify AnalyticsActivity chart touch interaction does not crash', 'Tap on chartCarbonSavedTrend.', 'Chart touch', 'Highlight/marker responds without crash.', 'AND-215', 'TC_ANA_CHARTS'],
        ['Verify AnalyticsActivity supports Android Back key', 'Press Android Back on AnalyticsActivity.', 'Back key', 'Returns cleanly.', 'AND-216', 'TC_ANA_NAV'],
        ['Verify AnalyticsActivity displays correct user display name in tvUser', 'Open AnalyticsActivity while logged in.', 'Auth user', 'tvUser shows user name or email prefix.', 'AND-217', 'TC_ANA_UI'],
        ['Verify AnalyticsActivity handles dark theme palette cleanly', 'Switch theme to Dark in Settings and open AnalyticsActivity.', 'Theme=Dark', 'Charts and cards remain legible in dark mode.', 'AND-218', 'TC_ANA_CHARTS'],
        ['Verify AnalyticsActivity handles light theme palette cleanly', 'Switch theme to Light and open AnalyticsActivity.', 'Theme=Light', 'Charts and cards render cleanly in light mode.', 'AND-219', 'TC_ANA_UI'],
        ['Verify AnalyticsActivity formats distance and CO2 to decimal precision', 'Inspect tvDistanceCount and tvCo2Saved text format.', 'Formatting', 'Formatted with clean units (km, kg).', 'AND-220', 'TC_ANA_UI'],
        ['Verify AnalyticsActivity reachable via BottomNav nav_eco_analytics', 'Tap Eco Analytics tab in bottomNavigation.', 'BottomNav', 'Launches AnalyticsActivity.', 'AND-221', 'TC_ANA_NAV'],
        ['Verify AnalyticsActivity handles 0-trip Firestore snapshot gracefully', 'Inspect AnalyticsActivity for brand new user with 0 trips.', '0 trips', 'Charts render empty/baseline state without crash.', 'AND-222', 'TC_ANA_CHARTS'],
        ['Verify AnalyticsActivity preserves scroll/data on resume', 'Background and resume AnalyticsActivity.', 'onResume', 'Data remains intact.', 'AND-223', 'TC_ANA_UI'],
        ['Verify AnalyticsActivity toolbar title contrast and sizing', 'Inspect tvTitle typography and bounds.', 'Typography', 'Fits within screen width without truncation.', 'AND-224', 'TC_ANA_UI'],
        ['Verify AnalyticsActivity logs zero fatal errors in logcat', 'Check logcat after Analytics interactions.', 'Logcat', 'Zero FATAL EXCEPTION entries.', 'AND-225', 'TC_NO_CRASH_LOGCAT'],
      ],
    },

    // =========================================================================
    // 7. AI ASSISTANT (AiAssistantActivity & BottomSheet) - 25 cases
    // =========================================================================
    {
      module: 'AI Assistant',
      subModule: 'AiAssistantActivity & Chat',
      activity: '.AiAssistantActivity',
      type: 'Functional',
      priority: 'High',
      pre: 'AiAssistantActivity is launched.',
      cases: [
        ['Verify AiAssistantActivity displays greeting title and subtitle', 'Open AiAssistantActivity.', 'activity_ai_assistant', 'tvGreetingTitle and tvGreetingSubtitle visible.', 'AND-226', 'TC_AI_UI'],
        ['Verify initial AI welcome message appears in rvChatMessages', 'Inspect RecyclerView id/rvChatMessages on launch.', 'Welcome msg', 'item_chat_ai welcome bubble appears.', 'AND-227', 'TC_AI_UI'],
        ['Verify all 6 quick action chips render in AiAssistantActivity', 'Inspect chipEcoAnalytics, History, Settings, Profile, Navigate, EcoTips.', 'Chips', 'All 6 quick chips visible and clickable.', 'AND-228', 'TC_AI_CHIPS'],
        ['Verify typing empty/whitespace message in etMessage does not crash send', 'Leave etMessage blank and tap btnSend.', 'msg=""', 'Empty message ignored cleanly.', 'AND-229', 'TC_AI_CHAT'],
        ['Verify sending a valid prompt adds user bubble item_chat_user', 'Type "Give me eco travel tips" in etMessage and tap btnSend.', 'Valid prompt', 'User message appears in rvChatMessages with timestamp.', 'AND-230', 'TC_AI_CHAT'],
        ['Verify AI response bubble item_chat_ai appears after sending prompt', 'Wait after sending prompt.', 'AI reply', 'Assistant reply or fallback message renders in chat.', 'AND-231', 'TC_AI_CHAT'],
        ['Verify tapping chipEcoTips sends Eco Tips prompt automatically', 'Tap id/chipEcoTips.', 'Tap chip', 'Sends prompt and adds chat bubbles.', 'AND-232', 'TC_AI_CHIPS'],
        ['Verify tapping chipEcoAnalytics triggers Analytics navigation/command', 'Tap id/chipEcoAnalytics.', 'Tap chip', 'Executes Eco Analytics action or response.', 'AND-233', 'TC_AI_CHIPS'],
        ['Verify tapping chipHistory triggers History action', 'Tap id/chipHistory.', 'Tap chip', 'Executes History action or response.', 'AND-234', 'TC_AI_CHIPS'],
        ['Verify tapping chipSettings triggers Settings action', 'Tap id/chipSettings.', 'Tap chip', 'Executes Settings action or response.', 'AND-235', 'TC_AI_CHIPS'],
        ['Verify tapping chipProfile triggers Profile action', 'Tap id/chipProfile.', 'Tap chip', 'Executes Profile action or response.', 'AND-236', 'TC_AI_CHIPS'],
        ['Verify tapping chipNavigate triggers Navigation command parsing', 'Tap id/chipNavigate.', 'Tap chip', 'CommandParser handles navigation intent.', 'AND-237', 'TC_AI_CHIPS'],
        ['Verify etMessage clears after tapping btnSend', 'Send message and inspect etMessage text.', 'Input clear', 'etMessage resets to empty string.', 'AND-238', 'TC_AI_CHAT'],
        ['Verify btnVoice button is visible and handles missing speech activity safely', 'Tap id/btnVoice.', 'Tap mic', 'Requests audio permission or handles SpeechRecognizer safely.', 'AND-239', 'TC_AI_VOICE'],
        ['Verify btnBack closes AiAssistantActivity cleanly', 'Tap id/btnBack.', 'Tap Back', 'Finishes AiAssistantActivity cleanly.', 'AND-240', 'TC_AI_UI'],
        ['Verify rvChatMessages scrolls to bottom on new messages', 'Send 2+ prompts and inspect last visible chat item.', 'Auto-scroll', 'Latest message is visible in viewport.', 'AND-241', 'TC_AI_CHAT'],
        ['Verify AiAssistantActivity adjusts layout cleanly when keyboard opens', 'Focus etMessage (windowSoftInputMode=adjustResize).', 'Soft keyboard', 'layoutBottomBar remains visible above keyboard.', 'AND-242', 'TC_AI_UI'],
        ['Verify AiAssistantBottomSheet IDs match bottom_sheet_ai_assistant.xml', 'Verify btnAiClose, 8 chips, tvAiResponseText, etAiInput, btnAiSend.', 'BottomSheet', 'All BottomSheet AI views defined and interactive.', 'AND-243', 'TC_AI_UI'],
        ['Verify CommandParser handles multi-intent eco queries safely', 'Send "navigate to Chennai" prompt in chat.', 'CommandParser', 'Parses destination without exception.', 'AND-244', 'TC_AI_CHAT'],
        ['Verify AiAssistantActivity handles long 500-char prompt safely', 'Enter 500-char string and tap btnSend.', '500 chars', 'Chat bubble wraps text cleanly without crash.', 'AND-245', 'TC_AI_CHAT'],
        ['Verify AiAssistantActivity handles Android Back key cleanly', 'Press Android Back on AiAssistantActivity.', 'Back key', 'Finishes activity cleanly.', 'AND-246', 'TC_AI_UI'],
        ['Verify AiAssistantActivity greeting uses logged-in email prefix or default', 'Inspect tvGreetingTitle text.', 'Greeting', 'Shows personalized name or "Greenroute123".', 'AND-247', 'TC_AI_UI'],
        ['Verify GeminiManager handles missing/empty API key gracefully', 'Send prompt when BuildConfig.GEMINI_API_KEY is empty or invalid.', 'Fallback', 'Shows helpful fallback error instead of crash.', 'AND-248', 'TC_AI_CHAT'],
        ['Verify ChatMessageAdapter binds user and AI timestamps properly', 'Inspect tvUserTime and tvAiTime inside chat bubbles.', 'Timestamps', 'Non-empty time labels render.', 'AND-249', 'TC_AI_CHAT'],
        ['Verify AiAssistantActivity logs zero fatal errors in logcat', 'Check logcat after AI chat tests.', 'Logcat', 'Zero FATAL EXCEPTION entries.', 'AND-250', 'TC_NO_CRASH_LOGCAT'],
      ],
    },

    // =========================================================================
    // 8. PROFILE & EDIT PROFILE (ProfileActivity & EditProfileActivity) - 35 cases
    // =========================================================================
    {
      module: 'Profile & Edit Profile',
      subModule: 'ProfileActivity & EditProfileActivity',
      activity: '.ProfileActivity',
      type: 'Functional',
      priority: 'High',
      pre: 'ProfileActivity is open.',
      cases: [
        ['Verify ProfileActivity renders cardProfile, avatar, tvTitle, tvEmail, tvStatus', 'Open ProfileActivity.', 'activity_profile', 'Profile header views visible.', 'AND-251', 'TC_PROF_UI'],
        ['Verify ProfileActivity displays guest or logged-in status text in tvStatus', 'Inspect id/tvStatus.', 'tvStatus', 'Shows "Status : Logged In ✅" or "Status : Not Logged In".', 'AND-252', 'TC_PROF_UI'],
        ['Verify ProfileActivity renders all 6 Eco Stats views', 'Inspect tvTotalTripsProfile..tvAvgEcoScoreProfile.', 'Eco stats', 'All 6 eco statistic views display.', 'AND-253', 'TC_PROF_UI'],
        ['Verify ProfileActivity renders Recent Trips section and btnViewAllHistory', 'Scroll to layoutRecentTrips and btnViewAllHistory.', 'Recent trips', 'Section and View All History CTA visible.', 'AND-254', 'TC_PROF_UI'],
        ['Verify tapping btnViewAllHistory opens HistoryActivity', 'Tap id/btnViewAllHistory.', 'Tap View All', 'Transitions to .HistoryActivity.', 'AND-255', 'TC_PROF_NAV'],
        ['Verify tapping btnSettings opens SettingsActivity', 'Tap id/btnSettings.', 'Tap Settings', 'Transitions to .SettingsActivity.', 'AND-256', 'TC_PROF_NAV'],
        ['Verify tapping btnHelp opens Help & Support dialog and dismisses', 'Tap id/btnHelp.', 'Tap Help', 'Help dialog with support@greenroute.app shows and closes cleanly.', 'AND-257', 'TC_PROF_DIALOGS'],
        ['Verify tapping btnShare invokes Android Share sheet safely', 'Tap id/btnShare.', 'Tap Share', 'Chooser / share intent launches without crash; Back returns.', 'AND-258', 'TC_PROF_DIALOGS'],
        ['Verify tapping btnEditProfile launches EditProfileActivity', 'Tap id/btnEditProfile.', 'Tap Edit Profile', 'Current activity becomes .EditProfileActivity.', 'AND-259', 'TC_EDIT_PROF_OPEN'],
        ['Verify EditProfileActivity displays avatar, camera button, and all inputs', 'Inspect imgProfilePhoto, btnChangePhoto, etFullName, Email, Phone, City, Gender, Vehicle, Bio.', 'activity_edit_profile', 'All Edit Profile views render cleanly.', 'AND-260', 'TC_EDIT_PROF_UI'],
        ['Verify EditProfileActivity etEmail is read-only/disabled', 'Inspect etEmail enabled/focusable state.', 'etEmail', 'Email field cannot be edited directly.', 'AND-261', 'TC_EDIT_PROF_UI'],
        ['Verify tapping btnChangePhoto opens Profile Picture bottom sheet', 'Tap id/btnChangePhoto.', 'Tap Camera', 'layout_profile_picture_bottom_sheet opens with Camera, Gallery, Remove.', 'AND-262', 'TC_EDIT_PROF_PHOTO_SHEET'],
        ['Verify Profile Picture sheet Camera/Gallery/Remove options are clickable', 'Inspect btnOptionCamera, btnOptionGallery, btnOptionRemove.', 'Sheet options', 'Options visible; Back dismisses sheet cleanly.', 'AND-263', 'TC_EDIT_PROF_PHOTO_SHEET'],
        ['Verify EditProfileActivity validates empty etFullName on btnSaveProfile', 'Clear etFullName and tap btnSaveProfile.', 'name=""', 'tilFullName displays error; does not save empty name.', 'AND-264', 'TC_EDIT_PROF_VALIDATION'],
        ['Verify EditProfileActivity dropdowns actGender and actPreferredVehicle work', 'Tap actGender and actPreferredVehicle.', 'Dropdowns', 'Gender & Vehicle dropdown options selectable.', 'AND-265', 'TC_EDIT_PROF_VALIDATION'],
        ['Verify EditProfileActivity btnCancel returns to ProfileActivity without saving', 'Modify City and tap btnCancel.', 'Tap Cancel', 'Returns to .ProfileActivity cleanly.', 'AND-266', 'TC_EDIT_PROF_CANCEL'],
        ['Verify EditProfileActivity saves updated name/city/bio when authenticated', 'Edit Full Name, City, Bio and tap btnSaveProfile.', 'Auth save', 'Saves to Firestore and updates ProfileActivity.', 'AND-267', 'TC_EDIT_PROF_SAVE'],
        ['Verify ProfileActivity tvAvatarInitial shows uppercase first letter when no photo', 'Inspect id/tvAvatarInitial when avatar image absent.', 'Initial fallback', 'Displays uppercase initial.', 'AND-268', 'TC_PROF_UI'],
        ['Verify ProfileActivity bottomNavigation highlights nav_profile tab', 'Inspect bottomNavigation on ProfileActivity.', 'nav_profile', 'Profile tab active.', 'AND-269', 'TC_PROF_UI'],
        ['Verify ProfileActivity quick action buttons respond cleanly when scrolled', 'Scroll through Quick Actions and inspect all 5 buttons.', 'Scroll', 'Edit, Settings, Share, Help, Logout all reachable.', 'AND-270', 'TC_PROF_UI'],
        ['Verify ProfileActivity tapping btnLogout signs out to LoginActivity', 'Tap id/btnLogout on ProfileActivity.', 'Tap Logout', 'Signs out Firebase user and opens .LoginActivity.', 'AND-271', 'TC_PROF_LOGOUT'],
        ['Verify ProfileActivity handles Back key cleanly', 'Press Android Back on ProfileActivity.', 'Back key', 'Finishes cleanly without crash.', 'AND-272', 'TC_PROF_NAV'],
        ['Verify EditProfileActivity handles phone number input cleanly', 'Enter "+91 9876543210" in etPhone.', 'Phone input', 'Accepts formatted phone number.', 'AND-273', 'TC_EDIT_PROF_VALIDATION'],
        ['Verify EditProfileActivity handles multiline Bio input cleanly', 'Enter bio text in etBio.', 'Bio input', 'Multi-line EditText accepts text smoothly.', 'AND-274', 'TC_EDIT_PROF_VALIDATION'],
        ['Verify EditProfileActivity toolbar back arrow returns to ProfileActivity', 'Tap navigation icon on toolbarEditProfile.', 'Toolbar back', 'Returns to .ProfileActivity.', 'AND-275', 'TC_EDIT_PROF_CANCEL'],
        ['Verify EditProfileActivity progressBarSave hides when idle', 'Inspect progressBarSave initially.', 'Idle state', 'Progress indicator is hidden when not saving.', 'AND-276', 'TC_EDIT_PROF_UI'],
        ['Verify ProfileActivity recent trip item tap opens HistoryActivity', 'Tap a recent trip row in layoutRecentTrips if present.', 'Tap recent', 'Opens .HistoryActivity.', 'AND-277', 'TC_PROF_NAV'],
        ['Verify ProfileActivity updates tvVehicle chip when preferredVehicle changes', 'Change preferredVehicle in EditProfile and inspect tvVehicle.', 'Vehicle sync', 'tvVehicle reflects updated vehicle.', 'AND-278', 'TC_EDIT_PROF_SAVE'],
        ['Verify ProfileActivity handles guest state without crashing on Edit/Save', 'Open EditProfileActivity while guest and attempt save.', 'Guest state', 'Handles missing FirebaseUser gracefully.', 'AND-279', 'TC_EDIT_PROF_VALIDATION'],
        ['Verify ProfileActivity dark mode rendering', 'Enable Dark Theme in Settings and open ProfileActivity.', 'Theme=Dark', 'Cards and text remain legible.', 'AND-280', 'TC_PROF_UI'],
        ['Verify ProfileActivity portrait scrolling covers full card stack', 'Scroll ProfileActivity top to bottom.', 'Scroll', 'All cards render smoothly.', 'AND-281', 'TC_PROF_UI'],
        ['Verify EditProfileActivity handles long bio (300 chars) gracefully', 'Type 300-char bio into etBio.', '300 chars', 'No overflow or crash.', 'AND-282', 'TC_EDIT_PROF_VALIDATION'],
        ['Verify ProfileActivity bottomNavigation navigates to Dashboard/History/Analytics', 'Tap bottom nav tabs from ProfileActivity.', 'BottomNav', 'Switches cleanly across activities.', 'AND-283', 'TC_PROF_NAV'],
        ['Verify ProfileActivity handles rapid taps on Help/Edit safely', 'Tap btnHelp and dismiss cleanly.', 'Rapid tap', 'No duplicate dialog crash.', 'AND-284', 'TC_PROF_DIALOGS'],
        ['Verify Profile & EditProfile log zero fatal errors in logcat', 'Check logcat after Profile flows.', 'Logcat', 'Zero FATAL EXCEPTION entries.', 'AND-285', 'TC_NO_CRASH_LOGCAT'],
      ],
    },

    // =========================================================================
    // 9. SETTINGS, LEGAL, THEME & ACCESSIBILITY (SettingsActivity + About/Privacy/Terms) - 40 cases
    // =========================================================================
    {
      module: 'Settings & Legal',
      subModule: 'SettingsActivity & Legal Pages',
      activity: '.SettingsActivity',
      type: 'Functional',
      priority: 'High',
      pre: 'SettingsActivity is open.',
      cases: [
        ['Verify SettingsActivity renders toolbar, theme radio group, spinners & switches', 'Open SettingsActivity.', 'activity_settings', 'All primary preference sections render.', 'AND-286', 'TC_SET_UI'],
        ['Verify Light, Dark, and System Default theme radio buttons switch theme', 'Tap rbDarkTheme then rbLightTheme then rbSystemDefault.', 'rgTheme', 'Theme preference updates and applies AppCompatDelegate mode.', 'AND-287', 'TC_SET_THEME'],
        ['Verify spDefaultVehicle spinner changes default vehicle', 'Tap spDefaultVehicle and select "Cycle" then "Car".', 'spDefaultVehicle', 'Persists default_vehicle in SharedPreferences.', 'AND-288', 'TC_SET_SPINNERS'],
        ['Verify spPreferredRoute spinner updates route preference', 'Tap spPreferredRoute and select an option.', 'spPreferredRoute', 'Updates preferred_route preference.', 'AND-289', 'TC_SET_SPINNERS'],
        ['Verify spLanguage spinner switches language and displays toast', 'Tap spLanguage and select Telugu / English.', 'spLanguage', 'Updates language_pref and displays confirmation toast.', 'AND-290', 'TC_SET_SPINNERS'],
        ['Verify all 4 alert switches toggle state cleanly', 'Toggle swTrafficAlerts, swWeatherAlerts, swEcoTips, swRouteNotifications.', 'Alert switches', 'All 4 switches flip checked state without crash.', 'AND-291', 'TC_SET_SWITCHES'],
        ['Verify all 4 display metric switches toggle state cleanly', 'Toggle swShowFuelCost, swShowCarbon, swShowEcoScore, swShowAIRecommendation.', 'Display switches', 'All 4 display switches flip checked state cleanly.', 'AND-292', 'TC_SET_SWITCHES'],
        ['Verify swHighAccuracy and swSaveRecent switches toggle cleanly', 'Toggle swHighAccuracy and swSaveRecent.', 'Location switches', 'Both switches update preference state cleanly.', 'AND-293', 'TC_SET_SWITCHES'],
        ['Verify invalid negative/zero Petrol price shows error on btnSaveFuelPrices', 'Enter "0" in etPetrolPrice and tap btnSaveFuelPrices.', 'petrol="0"', 'Rejects invalid fuel price cleanly.', 'AND-294', 'TC_SET_FUEL_PRICES'],
        ['Verify valid custom Petrol & Diesel prices save and reload', 'Enter "104.50" & "92.25" and tap btnSaveFuelPrices.', 'Valid prices', 'Saves to SettingsManager; values persist.', 'AND-295', 'TC_SET_FUEL_PRICES'],
        ['Verify btnResetFuelPrices clears custom Petrol & Diesel prices', 'Tap id/btnResetFuelPrices.', 'Reset prices', 'etPetrolPrice and etDieselPrice clear to empty.', 'AND-296', 'TC_SET_FUEL_PRICES'],
        ['Verify btnClearHistory clears app cache cleanly', 'Tap id/btnClearHistory.', 'Clear cache', 'Executes cache clear and shows confirmation.', 'AND-297', 'TC_SET_ACTIONS'],
        ['Verify btnChangePassword handles signed-in or guest user safely', 'Tap id/btnChangePassword.', 'Change password', 'Sends reset email or prompts to sign in without crash.', 'AND-298', 'TC_SET_ACTIONS'],
        ['Verify btnAbout opens AboutAppActivity with logo, name & version', 'Tap id/btnAbout.', 'AboutAppActivity', 'tvAboutAppName, imgAboutLogo, tvAboutVersion visible.', 'AND-299', 'TC_SET_LEGAL_PAGES'],
        ['Verify Back from AboutAppActivity returns to SettingsActivity', 'Press Back on AboutAppActivity.', 'Back key', 'Returns cleanly to .SettingsActivity.', 'AND-300', 'TC_SET_LEGAL_PAGES'],
        ['Verify btnPrivacyPolicy opens PrivacyPolicyActivity', 'Tap id/btnPrivacyPolicy.', 'PrivacyPolicyActivity', 'Privacy Policy screen renders cleanly.', 'AND-301', 'TC_SET_LEGAL_PAGES'],
        ['Verify Back from PrivacyPolicyActivity returns to SettingsActivity', 'Press Back on PrivacyPolicyActivity.', 'Back key', 'Returns cleanly to .SettingsActivity.', 'AND-302', 'TC_SET_LEGAL_PAGES'],
        ['Verify btnTerms opens TermsActivity', 'Tap id/btnTerms.', 'TermsActivity', 'Terms & Conditions screen renders cleanly.', 'AND-303', 'TC_SET_LEGAL_PAGES'],
        ['Verify Back from TermsActivity returns to SettingsActivity', 'Press Back on TermsActivity.', 'Back key', 'Returns cleanly to .SettingsActivity.', 'AND-304', 'TC_SET_LEGAL_PAGES'],
        ['Verify btnShareApp invokes Android share chooser safely', 'Tap id/btnShareApp.', 'Share App', 'Opens chooser without crash; Back returns.', 'AND-305', 'TC_SET_ACTIONS'],
        ['Verify btnRateApp handles Play Store / fallback safely', 'Tap id/btnRateApp.', 'Rate App', 'Handles missing Play Store or opens rating safely.', 'AND-306', 'TC_SET_ACTIONS'],
        ['Verify btnContactDeveloper handles email / fallback safely', 'Tap id/btnContactDeveloper.', 'Contact Dev', 'Handles mailto intent or toast fallback safely.', 'AND-307', 'TC_SET_ACTIONS'],
        ['Verify btnResetSettings opens confirmation dialog and resets defaults', 'Tap id/btnResetSettings and confirm/cancel dialog.', 'Reset Settings', 'Confirmation dialog works and restores default prefs.', 'AND-308', 'TC_SET_RESET'],
        ['Verify btnProfile, btnDashboard, btnHistory quick links navigate', 'Tap quick navigation buttons on SettingsActivity.', 'Quick links', 'Navigate to Profile, Main, History cleanly.', 'AND-309', 'TC_SET_NAV'],
        ['Verify SettingsActivity bottomNavigation highlights nav_settings tab', 'Inspect bottomNavigation on SettingsActivity.', 'nav_settings', 'Settings tab active.', 'AND-310', 'TC_SET_UI'],
        ['Verify SettingsActivity toolbar back arrow finishes activity', 'Tap back arrow on Settings toolbar.', 'Toolbar back', 'Returns to previous activity.', 'AND-311', 'TC_SET_NAV'],
        ['Verify btnLogout opens logout confirmation dialog', 'Tap id/btnLogout on SettingsActivity.', 'Logout dialog', 'Confirmation dialog displays; Cancel dismisses, Confirm signs out.', 'AND-312', 'TC_SET_LOGOUT'],
        ['Verify confirming Logout signs out to LoginActivity', 'Confirm logout inside Settings logout dialog.', 'Confirm Logout', 'Signs out and transitions to .LoginActivity.', 'AND-313', 'TC_SET_LOGOUT'],
        ['Verify BottomNavHelper transitions cleanly across all 5 main tabs', 'Navigate Dashboard -> Analytics -> History -> Settings -> Profile -> Dashboard.', '5-tab cycle', 'All 5 tabs switch smoothly without crash.', 'AND-314', 'TC_BOTTOM_NAV_CYCLE'],
        ['Verify SettingsActivity scrolls smoothly from top to bottom', 'Scroll SettingsActivity ScrollView top to bottom.', 'Scroll', 'All cards and btnLogout reachable.', 'AND-315', 'TC_SET_UI'],
        ['Verify SettingsActivity preserves preferences across app restart', 'Change switch/fuel price, terminate & relaunch app.', 'Persistence', 'Saved preferences restored from SharedPreferences.', 'AND-316', 'TC_SET_FUEL_PRICES'],
        ['Verify app memory/UI stability after 10+ rapid screen switches', 'Cycle through activities rapidly.', 'Stability', 'App remains responsive with zero ANR.', 'AND-317', 'TC_BOTTOM_NAV_CYCLE'],
        ['Verify SettingsActivity portrait screen bounds contain no clipped buttons', 'Check width bounds of Settings buttons.', 'Layout bounds', 'All buttons fit within device width.', 'AND-318', 'TC_SET_UI'],
        ['Verify About, Privacy, and Terms activities handle dark mode cleanly', 'Open About, Privacy, Terms under Dark Theme.', 'Dark theme', 'Text and backgrounds maintain contrast.', 'AND-319', 'TC_SET_LEGAL_PAGES'],
        ['Verify SettingsActivity swEnableLocation off shows disabled toast', 'Toggle swEnableLocation off.', 'Location off', 'Shows "Location disabled for route planning" toast.', 'AND-320', 'TC_SET_SWITCHES'],
        ['Verify app launch cold start completes under 5000ms', 'Terminate app and measure launch time to interactive view.', 'Cold start', 'Interactive UI appears under 5000ms.', 'AND-321', 'TC_PERF_COLD_START'],
        ['Verify app handles backgrounding and foregrounding on Dashboard', 'Send app to background for 2s and activate.', 'Lifecycle', 'Restores current activity cleanly.', 'AND-322', 'TC_PERF_COLD_START'],
        ['Verify Android Back stack behaves predictably across sub-activities', 'Open Main -> Settings -> About -> Back -> Back.', 'Back stack', 'Returns step-by-step cleanly.', 'AND-323', 'TC_SET_LEGAL_PAGES'],
        ['Verify SettingsActivity handles invalid decimal fuel price gracefully', 'Enter "abc" or "." into etDieselPrice and save.', 'Invalid input', 'Handles NumberFormatException safely.', 'AND-324', 'TC_SET_FUEL_PRICES'],
        ['Verify entire Android app session logs zero FATAL EXCEPTION in logcat', 'Inspect adb logcat for AndroidRuntime FATAL EXCEPTION.', 'Logcat audit', 'Zero fatal crashes across entire E2E session.', 'AND-325', 'TC_NO_CRASH_LOGCAT'],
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
        activity: group.activity,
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
 * Generates the formatted 3-sheet Excel workbook for GreenRoute Android Appium E2E tests:
 *  1. Executive Summary (formula-driven from Test Case Details)
 *  2. Test Case Details (all 325 test cases)
 *  3. Execution Log (live Appium test run log)
 */
async function generateAppiumExcelReport({
  resultsMap = {},
  executionLogs = [],
  runMetadata = {},
  outputPath = path.resolve(__dirname, '..', 'reports', 'GreenRoute_Appium_E2E_Test_Cases.xlsx'),
} = {}) {
  const catalog = buildAppiumTestCatalog();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'GreenRoute QA Automation (Appium UiAutomator2)';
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
  // SHEET 2: Test Case Details (325 rows, rows 3..327)
  // ===========================================================================
  detailSheet.mergeCells('A1:O1');
  const detailBanner = detailSheet.getCell('A1');
  detailBanner.value = `GreenRoute Android App — Detailed Appium E2E Test Case Suite (${catalog.length} Test Cases)`;
  detailBanner.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  detailBanner.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.headerBg } };
  detailBanner.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  detailSheet.getRow(1).height = 30;

  const detailHeaders = [
    'TC ID',
    'Module',
    'Sub-Module',
    'Activity',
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
      : `Pending Appium run on Android device/emulator (${tc.autoKey}).`;
    const automationLabel = `Appium (${tc.autoKey})`;
    const duration = runResult && typeof runResult.durationMs === 'number' ? runResult.durationMs : '';

    const row = detailSheet.addRow([
      tc.id,
      tc.module,
      tc.subModule,
      tc.activity,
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
        horizontal:
          colNumber === 1 || colNumber === 4 || colNumber === 6 || colNumber === 7 || colNumber === 13 || colNumber === 15
            ? 'center'
            : 'left',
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

  const detailWidths = [10, 24, 24, 22, 42, 14, 11, 28, 38, 22, 42, 42, 12, 26, 14];
  detailWidths.forEach((w, i) => {
    detailSheet.getColumn(i + 1).width = w;
  });

  // ===========================================================================
  // SHEET 1: Executive Summary
  // ===========================================================================
  summarySheet.mergeCells('A1:H1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'GreenRoute Android App — Appium E2E Test Execution & Case Summary';
  titleCell.font = { bold: true, size: 15, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.headerBg } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  summarySheet.getRow(1).height = 34;

  const metaRows = [
    ['Target Application', runMetadata.appPackage || 'com.greenroute.app (Android Native App)'],
    ['Device / Automation', runMetadata.device || 'Android Emulator / UiAutomator2 (Appium 2)'],
    ['Execution Timestamp', runMetadata.timestamp || new Date().toISOString()],
    ['Run Mode', runMetadata.mode || 'Appium E2E Suite (tests/app-e2e-tests.js)'],
    ['Total Test Cases', { formula: `COUNTA('Test Case Details'!A${startDataRow}:A${endDataRow})` }],
    ['Appium Mapped Cases', { formula: `COUNTIF('Test Case Details'!N${startDataRow}:N${endDataRow},"Appium*")` }],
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

  const modHeaderRowNum = 17;
  summarySheet.getCell('A16').value = 'Module-Wise Test Case Breakdown';
  summarySheet.getCell('A16').font = { bold: true, size: 12, color: { argb: colors.headerBg } };

  const modHeaders = ['Module', 'Total Cases', 'Appium Mapped', 'Passed', 'Failed', 'Skipped', 'Not Run', 'Executed Pass %'];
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
      { formula: `COUNTIFS(${modCol},A${rNum},${autoCol},"Appium*")` },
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
  // SHEET 3: Execution Log
  // ===========================================================================
  logSheet.mergeCells('A1:G1');
  const logBanner = logSheet.getCell('A1');
  logBanner.value = 'Appium UiAutomator2 E2E Execution Log (tests/app-e2e-tests.js)';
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
      'Appium Excel Test Case Catalog Generated',
      'INFO',
      0,
      'Run `npm test` inside appium-tests/ with Appium server & Android emulator/device connected to populate live run results.',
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
  generateAppiumExcelReport()
    .then((summary) => {
      console.log(`Generated Appium Excel report: ${summary.outputPath}`);
      console.log(`Total test cases: ${summary.totalCases} (Appium-mapped: ${summary.mappedAutomatedCases})`);
    })
    .catch((err) => {
      console.error('Failed to generate Appium Excel report:', err);
      process.exitCode = 1;
    });
}

module.exports = {
  buildAppiumTestCatalog,
  generateAppiumExcelReport,
};
