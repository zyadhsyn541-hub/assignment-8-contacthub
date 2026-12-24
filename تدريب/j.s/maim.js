// ==========================================
// 1. Selectors (طابق الـ IDs مع ملف الـ HTML بتاعك)
// ==========================================
const contactNameInput   = document.getElementById("contactName");
const contactPhoneInput  = document.getElementById("contactPhone");
const contactEmailInput  = document.getElementById("contactEmail");
const contactGroupInput  = document.getElementById("contactGroup"); // اختياري
const searchInput        = document.getElementById("searchInput");

const contactsContainer  = document.getElementById("contactsContainer");
const favoritesContainer = document.getElementById("favoritesContainer");

const addBtn             = document.getElementById("addBtn");
const updateBtn          = document.getElementById("updateBtn");
const contactModal       = document.getElementById("contactModal"); // الـ Modal بتاعك

// ==========================================
// 2. Data & LocalStorage
// ==========================================
let contactsList = [];
let currentIndex = null; // لتخزين الـ index عند التعديل

if (localStorage.getItem("contacts") !== null) {
  contactsList = JSON.parse(localStorage.getItem("contacts"));
  displayContacts(contactsList);
  displayFavorites();
}

function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contactsList));
}

// ==========================================
// 3. Validation (Regex)
// ==========================================
const nameRegex  = /^[a-zA-Z\u0600-\u06FF\s]{3,30}$/; // عربي أو إنجليزي من 3 لـ 30 حرف
const phoneRegex = /^01[0125][0-9]{8}$/;              // رقم موبايل مصري صحيح
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;     // إيميل صحيح

function validateContact(name, phone, email) {
  if (!nameRegex.test(name.trim())) {
    Swal.fire({
      icon: "warning",
      title: "اسم غير صحيح",
      text: "من فضلك أدخل اسماً يحتوي على 3 أحرف على الأقل."
    });
    return false;
  }
  if (!phoneRegex.test(phone.trim())) {
    Swal.fire({
      icon: "warning",
      title: "رقم هاتف غير صحيح",
      text: "من فضلك أدخل رقم موبايل مصري صحيح (11 رقم يبدأ بـ 010/011/012/015)."
    });
    return false;
  }
  if (email.trim() !== "" && !emailRegex.test(email.trim())) {
    Swal.fire({
      icon: "warning",
      title: "بريد إلكتروني غير صحيح",
      text: "من فضلك أدخل إيميل صحيح مثل name@example.com"
    });
    return false;
  }
  return true;
}

// ==========================================
// 4. Add Contact (Create)
// ==========================================
function addContact() {
  const name  = contactNameInput.value;
  const phone = contactPhoneInput.value;
  const email = contactEmailInput.value;
  const group = contactGroupInput ? contactGroupInput.value : "Other";

  if (!validateContact(name, phone, email)) return;

  const newContact = {
    id: Date.now(), // ID مميز لكل جهة اتصال
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim(),
    group: group,
    isFavorite: false
  };

  contactsList.push(newContact);
  saveToLocalStorage();
  displayContacts(contactsList);
  displayFavorites();
  clearForm();
  closeModal();

  Swal.fire({
    icon: "success",
    title: "تمت الإضافة!",
    text: `تم إضافة ${newContact.name} بنجاح.`,
    timer: 1800,
    showConfirmButton: false
  });
}

// ==========================================
// 5. Display Contacts & Favorites (Read)
// ==========================================
function displayContacts(list) {
  let cartona = "";

  if (list.length === 0) {
    contactsContainer.innerHTML = `<p class="text-center text-muted my-4">لا توجد جهات اتصال مطابقة.</p>`;
    return;
  }

  for (let i = 0; i < list.length; i++) {
    const contact = list[i];
    const favIconClass = contact.isFavorite ? "fa-solid fa-star text-warning" : "fa-regular fa-star";

    cartona += `
      <div class="col-md-6 col-lg-4 mb-3">
        <div class="card shadow-sm p-3 h-100">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h5 class="mb-1">${contact.name}</h5>
              <small class="text-muted">${contact.group}</small>
            </div>
            <button onclick="toggleFavorite(${contact.id})" class="btn btn-sm border-0" title="المفضلة">
              <i class="${favIconClass} fs-5"></i>
            </button>
          </div>

          <div class="my-3">
            <p class="mb-1"><i class="fa-solid fa-phone me-2 text-success"></i>${contact.phone}</p>
            <p class="mb-0"><i class="fa-solid fa-envelope me-2 text-primary"></i>${contact.email || "—"}</p>
          </div>

          <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
            <!-- Action Buttons -->
            <div>
              <a href="tel:${contact.phone}" class="btn btn-sm btn-outline-success me-1" title="اتصال">
                <i class="fa-solid fa-phone"></i>
              </a>
              <a href="mailto:${contact.email}" class="btn btn-sm btn-outline-primary" title="إرسال إيميل">
                <i class="fa-solid fa-envelope"></i>
              </a>
            </div>

            <!-- Edit & Delete -->
            <div>
              <button onclick="prepareUpdate(${contact.id})" class="btn btn-sm btn-outline-warning me-1" title="تعديل">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button onclick="deleteContact(${contact.id})" class="btn btn-sm btn-outline-danger" title="حذف">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  contactsContainer.innerHTML = cartona;
}

function displayFavorites() {
  if (!favoritesContainer) return;

  const favList = contactsList.filter(c => c.isFavorite);
  if (favList.length === 0) {
    favoritesContainer.innerHTML = `<p class="text-muted small">لا توجد جهات اتصال في المفضلة بعد.</p>`;
    return;
  }

  let cartona = "";
  for (let i = 0; i < favList.length; i++) {
    const contact = favList[i];
    cartona += `
      <div class="d-flex justify-content-between align-items-center p-2 mb-2 border rounded">
        <div>
          <strong>${contact.name}</strong>
          <div class="small text-muted">${contact.phone}</div>
        </div>
        <div>
          <a href="tel:${contact.phone}" class="btn btn-sm btn-success me-1"><i class="fa-solid fa-phone"></i></a>
          <button onclick="toggleFavorite(${contact.id})" class="btn btn-sm btn-outline-danger" title="إزالة من المفضلة">
            <i class="fa-solid fa-star"></i>
          </button>
        </div>
      </div>
    `;
  }
  favoritesContainer.innerHTML = cartona;
}

// ==========================================
// 6. Toggle Favorite
// ==========================================
function toggleFavorite(id) {
  const index = contactsList.findIndex(c => c.id === id);
  if (index === -1) return;

  contactsList[index].isFavorite = !contactsList[index].isFavorite;
  saveToLocalStorage();
  displayContacts(contactsList);
  displayFavorites();
}

// ==========================================
// 7. Update Contact
// ==========================================
function prepareUpdate(id) {
  const index = contactsList.findIndex(c => c.id === id);
  if (index === -1) return;

  currentIndex = index;
  const contact = contactsList[index];

  contactNameInput.value  = contact.name;
  contactPhoneInput.value = contact.phone;
  contactEmailInput.value = contact.email;
  if (contactGroupInput) contactGroupInput.value = contact.group;

  // إظهار زر التعديل وإخفاء زر الإضافة
  addBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
  openModal();
}

function updateContact() {
  if (currentIndex === null) return;

  const name  = contactNameInput.value;
  const phone = contactPhoneInput.value;
  const email = contactEmailInput.value;
  const group = contactGroupInput ? contactGroupInput.value : "Other";

  if (!validateContact(name, phone, email)) return;

  contactsList[currentIndex].name  = name.trim();
  contactsList[currentIndex].phone = phone.trim();
  contactsList[currentIndex].email = email.trim();
  contactsList[currentIndex].group = group;

  saveToLocalStorage();
  displayContacts(contactsList);
  displayFavorites();
  clearForm();
  closeModal();

  currentIndex = null;
  addBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");

  Swal.fire({
    icon: "success",
    title: "تم التعديل!",
    text: "تم تحديث بيانات جهة الاتصال بنجاح.",
    timer: 1800,
    showConfirmButton: false
  });
}

// ==========================================
// 8. Delete Contact (with SweetAlert2 Confirmation)
// ==========================================
function deleteContact(id) {
  const index = contactsList.findIndex(c => c.id === id);
  if (index === -1) return;

  Swal.fire({
    title: "هل أنت متأكد؟",
    text: `هل تريد حذف "${contactsList[index].name}" نهائياً؟`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "نعم، احذف!",
    cancelButtonText: "إلغاء"
  }).then((result) => {
    if (result.isConfirmed) {
      contactsList.splice(index, 1);
      saveToLocalStorage();
      displayContacts(contactsList);
      displayFavorites();

      Swal.fire({
        icon: "success",
        title: "تم الحذف!",
        text: "تم حذف جهة الاتصال بنجاح.",
        timer: 1500,
        showConfirmButton: false
      });
    }
  });
}

// ==========================================
// 9. Search (Name / Phone / Email)
// ==========================================
if (searchInput) {
  searchInput.addEventListener("input", function () {
    const term = searchInput.value.toLowerCase().trim();
    const filtered = contactsList.filter(contact =>
      contact.name.toLowerCase().includes(term) ||
      contact.phone.includes(term) ||
      contact.email.toLowerCase().includes(term)
    );
    displayContacts(filtered);
  });
}

// ==========================================
// 10. Helpers (Clear & Modal Controls)
// ==========================================
function clearForm() {
  contactNameInput.value  = "";
  contactPhoneInput.value = "";
  contactEmailInput.value = "";
  if (contactGroupInput) contactGroupInput.value = "Friends";
}

function openModal() {
  // لو بتستخدم Bootstrap 5 Modal:
  const modalInstance = bootstrap.Modal.getOrCreateInstance(contactModal);
  modalInstance.show();

  // أما لو Modal عاملته يدوي بـ display: none، استخدم السطر ده بدله:
  // contactModal.style.display = "block";
}

function closeModal() {
  const modalInstance = bootstrap.Modal.getInstance(contactModal);
  if (modalInstance) modalInstance.hide();

  // لو Modal يدوي:
  // contactModal.style.display = "none";
}

// ربط الأزرار
if (addBtn) addBtn.addEventListener("click", addContact);
if (updateBtn) updateBtn.addEventListener("click", updateContact);