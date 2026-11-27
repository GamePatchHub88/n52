// دوال التحقق

function validateCallsign(value) {
  const v = value.trim();
  if (v.length === 0)
    return { valid: false, message: "Enter a callsign", status: "Missing" };
  if (v.length < 3)
    return {
      valid: false,
      message: "Use at least 3 characters",
      status: "Too short",
    };
  if (v.length > 20)
    return {
      valid: false,
      message: "Use 20 characters or fewer",
      status: "Too long",
    };
  if (!/^[A-Za-z0-9_-]+$/.test(v)) {
    return {
      valid: false,
      message: "Use letters, numbers, _ or - only",
      status: "Bad character",
    };
  }
  return { valid: true, message: "", status: "OK" };
}

function validateEmail(value) {
  const v = value.trim();
  if (v.length === 0)
    return { valid: false, message: "Enter your email", status: "Missing" };

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    return {
      valid: false,
      message: "Enter a valid email, like you@example.com",
      status: "Malformed",
    };
  }
  return { valid: true, message: "", status: "OK" };
}

function validatePassword(v) {
  if (v.length === 0)
    return { valid: false, message: "Enter a password", status: "Missing" };
  if (v.length < 8)
    return {
      valid: false,
      message: "Use at least 8 characters",
      status: "Too short",
    };

  return { valid: true, message: "", status: "OK" };
}

function validateConfirm(value, password) {
  if (value.length === 0) {
    return {
      valid: false,
      message: "Confirm your password",
      status: "Missing",
    };
  }

  if (value !== password) {
    return {
      valid: false,
      message: "Passwords don't match",
      status: "Mismatch",
    };
  }

  return { valid: true, message: "", status: "OK" };
}

function validateTerms(checked) {
  if (checked === false)
    return {
      valid: false,
      message: "Accept the terms to continue",
      status: "Required",
    };
  return { valid: true, message: "", status: "OK" };
}
// -------------------------------------------------

// قوة كلمة المرور

function getPasswordStrength(value) {
  if (value.length === 0) return 0; // فارغة؟ ارجع 0 فوراً

  let score = 0;

  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;

  return score;
}

function renderStrength(fieldEl, score) {
  const labels = ["", "Weak", "Fair", "Good", "Strong"];

  fieldEl.dataset.strength = score;
  fieldEl.querySelector(".strength-label").textContent = labels[score];
}

// --------------------------------------------------

// دوال الحقول

function setFieldState(fieldEl, result) {
  const input = fieldEl.querySelector("input");
  const error = fieldEl.querySelector(".error");

  fieldEl.classList.toggle("is-valid", result.valid);
  fieldEl.classList.toggle("is-invalid", !result.valid);

  input.setAttribute("aria-invalid", String(!result.valid));

  error.textContent = result.message;
  error.hidden = result.valid;
}

function setTermsState(result) {
  const terms = document.querySelector('[data-field="terms"]');
  const input = document.querySelector("#terms");
  const error = document.querySelector("#terms-error");

  terms.classList.toggle("is-invalid", !result.valid);
  input.setAttribute("aria-invalid", String(!result.valid));
  error.textContent = result.message;
  error.hidden = result.valid;
}

function clearFieldState(fieldEl) {
  const input = fieldEl.querySelector("input");
  const error = fieldEl.querySelector(".error");

  fieldEl.classList.remove("is-valid", "is-invalid");
  input.removeAttribute("aria-invalid");
  error.textContent = "";
  error.hidden = true;
}

// -----------------------------------------------

// دوال الشاشة

const updateStatusRow = (name, state, text) => {
  const row = document.querySelector(`[data-row="${name}"]`);
  row.dataset.state = state;
  row.querySelector(".row-status").textContent = text;
};

const updateCallsignReadout = (value, isValid) => {
  const el = document.querySelector("#operator-callsign");
  el.textContent = isValid ? value : "Unassigned";
  el.classList.toggle("is-unassigned", !isValid);
};

const countReady = () => {
  const callsign = document.querySelector("#callsign").value;
  const email = document.querySelector("#email").value;
  const password = document.querySelector("#password").value;
  const confirm = document.querySelector("#confirm").value;
  const terms = document.querySelector("#terms").checked;

  let count = 0;

  if (validateCallsign(callsign).valid) count++;
  if (validateEmail(email).valid) count++;
  if (validatePassword(password).valid) count++;
  if (validateConfirm(confirm, password).valid) count++;
  if (validateTerms(terms).valid) count++;

  return count;
};

const renderReady = (count) => {
  document.querySelectorAll(".js-ready").forEach((el) => {
    el.textContent = `${count}/5 ready`;
    el.classList.toggle("is-complete", count === 5);
  });
};

function rowFromResult(name, value, result) {
  if (value === "") {
    updateStatusRow(name, "pending", "Pending");
  } else if (result.valid) {
    updateStatusRow(name, "ok", "OK");
  } else {
    updateStatusRow(name, "error", result.status);
  }
}

function syncAll() {
  const callsign = document.querySelector("#callsign").value;
  const email = document.querySelector("#email").value;
  const password = document.querySelector("#password").value;
  const confirm = document.querySelector("#confirm").value;
  const terms = document.querySelector("#terms").checked;

  const callsignResult = validateCallsign(callsign);
  const emailResult = validateEmail(email);
  const passwordResult = validatePassword(password);
  const confirmResult = validateConfirm(confirm, password);

  // 3. الصفوف
  rowFromResult("callsign", callsign, callsignResult);
  rowFromResult("email", email, emailResult);
  rowFromResult("password", password, passwordResult);
  rowFromResult("confirm", confirm, confirmResult);

  if (terms) {
    updateStatusRow("terms", "ok", "OK");
  } else {
    updateStatusRow("terms", "required", "Required");
  }

  updateCallsignReadout(callsign.trim(), callsignResult.valid);
  renderReady(countReady());
}

// --------------------------------------------------

// اظهار واخفاء كلمة المرور

function togglePasswordVisibility(button) {
  const input = document.getElementById(button.getAttribute("aria-controls"));
  const isHidden = input.type === "password";

  input.type = isHidden ? "text" : "password";
  button.setAttribute("aria-pressed", String(isHidden));

  const label = button.getAttribute("aria-label");
  button.setAttribute(
    "aria-label",
    isHidden ? label.replace("Show", "Hide") : label.replace("Hide", "Show"),
  );
}

// -------------------------------------------------------

// الأحداث
// ================= الأحداث =================

// هل لمس المستخدم الحقل؟ (لا نظهر الخطأ قبل ذلك)
const touched = {
  callsign: false,
  email: false,
  password: false,
  confirm: false,
  terms: false,
};

// تتحقق من حقل واحد حسب اسمه، وتعرض النتيجة إذا كان قد لُمس
function validateField(name) {
  const password = document.querySelector("#password").value;
  let result;

  if (name === "callsign") {
    result = validateCallsign(document.querySelector("#callsign").value);
  } else if (name === "email") {
    result = validateEmail(document.querySelector("#email").value);
  } else if (name === "password") {
    result = validatePassword(password);
  } else if (name === "confirm") {
    result = validateConfirm(
      document.querySelector("#confirm").value,
      password,
    );
  } else if (name === "terms") {
    result = validateTerms(document.querySelector("#terms").checked);
  }

  if (touched[name]) {
    if (name === "terms") {
      setTermsState(result);
    } else {
      setFieldState(document.querySelector(`[data-field="${name}"]`), result);
    }
  }

  return result;
}

// يعمل مع كل ضغطة مفتاح (وعند تغيير checkbox الشروط)
function handleInput(e) {
  const name = e.target.name;

  touched[name] = true;
  validateField(name);

  if (name === "password") {
    const field = document.querySelector('[data-field="password"]');
    renderStrength(field, getPasswordStrength(e.target.value));

    // إذا كتب المستخدم في confirm سابقاً، أعد فحصه لأن الباسورد تغيّر
    if (touched.confirm) validateField("confirm");
  }

  syncAll();
}

// يعمل عند مغادرة الحقل
function handleBlur(e) {
  const name = e.target.name;

  touched[name] = true;
  validateField(name);
  syncAll();
}

// يعمل عند الضغط على زر الإرسال
function handleSubmit(e) {
  e.preventDefault();

  const names = ["callsign", "email", "password", "confirm", "terms"];
  const invalid = [];

  names.forEach((name) => {
    touched[name] = true;
    const result = validateField(name);
    if (!result.valid) invalid.push(name);
  });

  syncAll();

  if (invalid.length > 0) {
    document.querySelector("#form-status").textContent =
      `${invalid.length} fields need attention`;
    document.querySelector(`#${invalid[0]}`).focus();
    return;
  }

  submitForm(); // نكتبها في الجزء السابع
}

// ---------------------------------------------------------

// الارسال والنجاح

function setLoading(isLoading) {
  const fields = document.querySelector("#fields");
  const btn = document.querySelector("#submit-btn");

  fields.disabled = isLoading;
  btn.classList.toggle("is-loading", isLoading);
  btn.setAttribute("aria-disabled", String(isLoading));
  btn.setAttribute("aria-busy", String(isLoading));
}

function showSuccess(callsign) {
  const panel = document.querySelector("#panel");

  panel.dataset.view = "success";
  document.querySelector("#success-callsign").textContent = callsign;

  document.querySelectorAll(".js-ready").forEach((el) => {
    el.textContent = "Provisioned";
    el.classList.add("is-complete");
  });

  document.querySelector("#success-title").focus();
}

function submitForm() {
  const btn = document.querySelector("#submit-btn");
  if (btn.getAttribute("aria-busy") === "true") return;

  const callsign = document.querySelector("#callsign").value.trim();

  setLoading(true);

  setTimeout(() => {
    setLoading(false);
    showSuccess(callsign);
  }, 1500);
}

// -----------------------------------------------------------

// دالة التشغيل

function init() {
  const form = document.querySelector("#signup-form");
  form.addEventListener("submit", handleSubmit);

  ["callsign", "email", "password", "confirm"].forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("input", handleInput);
    input.addEventListener("blur", handleBlur);
  });

  document.querySelector("#terms").addEventListener("change", handleInput);

  document.querySelectorAll(".toggle").forEach((button) => {
    button.addEventListener("click", () => togglePasswordVisibility(button));
  });

  syncAll();
}

init();

// -----------------------------------------------------------
