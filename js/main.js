var STORAGE_KEY = "contactList";
var contactList = loadContacts();
var contactNameInput = document.getElementById("fullName");
var contactNumberInput = document.getElementById("phoneNumber");
var contactEmailInput = document.getElementById("emailAddress");
var contactAddressInput = document.getElementById("Address");
var contactGroupInput = document.getElementById("Group");
var contactNotesInput = document.getElementById("Notes");
var contactImageInput = document.getElementById("change-photo");
var photoPreviewImg = document.getElementById("photo-preview-img");
var photoPlaceholderIcon = document.getElementById("photo-placeholder-icon");
var contactFavInput = document.getElementById("fav");
var contactEmargInput = document.getElementById("emarg");

var contactsContainer = document.getElementById("contacts");
var noContactsMsg = document.getElementById("no-contacts-msg");
var cardTemplate = document.getElementById("contact-card-template");
var uploadedImageData = "";

var favoriteContainer = document.getElementById("favorite");
var noFavoritesMsg = document.getElementById("no-favorites-msg");
var favoriteTemplate = document.getElementById("favorite-item-template");


var emergencyContainer = document.getElementById("emarj");
var noEmergencyMsg = document.getElementById("no-emergency-msg");
var emergencyTemplate = document.getElementById("emergency-item-template");


var totalCountEl = document.getElementById("total");
var favoriteCountEl = document.getElementById("favorite-count");
var emergencyCountEl = document.getElementById("Emar-count");
var contactsSubtitleEl = document.getElementById("contacts-subtitle");

var searchInput = document.getElementById("searcInput");


var editingContactId = null;
var modalEl = document.getElementById("staticBackdrop");
var saveButton = document.getElementById("addBtn");
var modalTitleEl = document.getElementById("staticBackdropLabel");


function validateName(name) {
  const nameRegex = /^[A-Za-z\s]{2,50}$/;
  var isValid = nameRegex.test(name.trim());
  return { isValid, errorMessage: isValid ? "" : "Name should contain only letters and spaces (2-50 characters)" };
}

function validatePhoneNumber(phoneNumber) {
  const phoneNumberRegex = /^(\+20|0)?1[0125][0-9]{8}$/;
  var isValid = phoneNumberRegex.test(phoneNumber.trim());
  return { isValid, errorMessage: isValid ? "" : "Please enter a valid Egyptian phone number" };
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var trimmed = email.trim();
  var isValid = trimmed === "" || emailRegex.test(trimmed);
  return { isValid, errorMessage: isValid ? "" : "Please enter a valid email address" };
}

function validateAddress(address) {
  var isValid = address.trim().length <= 100;
  return { isValid, errorMessage: isValid ? "" : "Address should not exceed 100 characters" };
}

function showError(fieldId, message) {
  var errorEl = document.getElementById(fieldId + "-error");
  if (!errorEl) return;
  errorEl.textContent = message;
}

function saveContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contactList));
  } catch (err) {
    console.error("Failed to save contacts to storage:", err);
  }
}

function loadContacts() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Failed to load contacts from storage:", err);
    return [];
  }
}


contactNameInput.addEventListener("input", function () {
  showError("fullName", validateName(contactNameInput.value).errorMessage);
});
contactNumberInput.addEventListener("input", function () {
  showError("phoneNumber", validatePhoneNumber(contactNumberInput.value).errorMessage);
});
contactEmailInput.addEventListener("input", function () {
  showError("emailAddress", validateEmail(contactEmailInput.value).errorMessage);
});
contactAddressInput.addEventListener("input", function () {
  showError("Address", validateAddress(contactAddressInput.value).errorMessage);
});

function validateContact(contactObj) {
  var nameResult = validateName(contactObj.fullName);
  var phoneResult = validatePhoneNumber(contactObj.phoneNumber);
  var emailResult = validateEmail(contactObj.emailAddress);
  var addressResult = validateAddress(contactObj.Address);

  showError("fullName", nameResult.errorMessage);
  showError("phoneNumber", phoneResult.errorMessage);
  showError("emailAddress", emailResult.errorMessage);
  showError("Address", addressResult.errorMessage);

  return nameResult.isValid && phoneResult.isValid && emailResult.isValid && addressResult.isValid;
}

function isPhoneDuplicate(phoneNumber, excludeId) {
  var normalized = phoneNumber.trim();
  return contactList.some(function (c) {
    return c.phoneNumber.trim() === normalized && c.id !== excludeId;
  });
}


contactImageInput.addEventListener("change", function () {
  var file = contactImageInput.files[0];
  if (!file) {
    uploadedImageData = "";
    clearPhotoPreview();
    return;
  }
  var reader = new FileReader();
  reader.onload = function (e) {
    uploadedImageData = e.target.result;
    setPhotoPreview(uploadedImageData);
  };
  reader.readAsDataURL(file);
});

function setPhotoPreview(src) {
  photoPreviewImg.src = src;
  photoPreviewImg.classList.remove("d-none");
  photoPlaceholderIcon.classList.add("d-none");
}

function clearPhotoPreview() {
  photoPreviewImg.src = "";
  photoPreviewImg.classList.add("d-none");
  photoPlaceholderIcon.classList.remove("d-none");
}


function openEditModal(contact) {
  editingContactId = contact.id;

  contactNameInput.value = contact.fullName;
  contactNumberInput.value = contact.phoneNumber;
  contactEmailInput.value = contact.emailAddress;
  contactAddressInput.value = contact.Address;
  contactGroupInput.value = contact.Group;
  contactNotesInput.value = contact.Notes;
  contactFavInput.checked = contact.fav;
  contactEmargInput.checked = contact.emarg;

  uploadedImageData = contact.image; 
  contactImageInput.value = ""; 
  setPhotoPreview(contact.image);

  showError("fullName", "");
  showError("phoneNumber", "");
  showError("emailAddress", "");
  showError("Address", "");
  showError("Group", "");

  if (modalTitleEl) modalTitleEl.textContent = "Edit Contact";
  if (saveButton) saveButton.textContent = "Save Changes";

  var modalInstance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
  modalInstance.show();
}



function saveContact() {
  var contactObject = {
    id: editingContactId || Date.now(),
    fullName: contactNameInput.value,
    phoneNumber: contactNumberInput.value,
    emailAddress: contactEmailInput.value,
    Address: contactAddressInput.value,
    Group: contactGroupInput.value,
    Notes: contactNotesInput.value,
    image: uploadedImageData || "images/contact-image.jpg",
    fav: contactFavInput.checked,
    emarg: contactEmargInput.checked,
  };

  if (contactObject.fullName.trim() === "") {
    Swal.fire({ icon: "error", title: "Missing Name", text: "Please enter a name for the contact!", confirmButtonColor: "#7c3aed" });
    return;
  }

  if (contactObject.phoneNumber.trim() === "") {
    Swal.fire({ icon: "error", title: "Missing Phone Number", text: "Please enter a phone number for the contact!", confirmButtonColor: "#7c3aed" });
    return;
  }

  if (!validateContact(contactObject)) {
    console.log("Validation failed, contact not saved.");
    return;
  }

  if (isPhoneDuplicate(contactObject.phoneNumber, editingContactId)) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone Number",
      text: "This phone number is already used by another contact!",
      confirmButtonColor: "#7c3aed",
    });
    return;
  }

  var wasEditing = editingContactId !== null;

  if (wasEditing) {
   
    var index = contactList.findIndex((c) => c.id === editingContactId);
    if (index !== -1) contactList[index] = contactObject;
  } else {
   
    contactList.push(contactObject);
  }

  renderAll();

  var modalInstance = bootstrap.Modal.getInstance(modalEl);
  if (modalInstance) modalInstance.hide();

  resetForm();

  Swal.fire({
    icon: "success",
    title: wasEditing ? "Contact Updated" : "Contact Added",
    text: wasEditing ? "Contact updated successfully!" : "User added successfully!",
    confirmButtonColor: "#7c3aed",
    timer: 2000,
    timerProgressBar: true,
  });
}


function addContact() {
  saveContact();
}

function resetForm() {
  contactNameInput.value = "";
  contactNumberInput.value = "";
  contactEmailInput.value = "";
  contactAddressInput.value = "";
  contactGroupInput.value = "select-group";
  contactNotesInput.value = "";
  contactImageInput.value = "";
  contactFavInput.checked = false;
  contactEmargInput.checked = false;
  uploadedImageData = "";
  editingContactId = null;
  clearPhotoPreview();

  if (modalTitleEl) modalTitleEl.textContent = "Add Contact";
  if (saveButton) saveButton.textContent = "Add Contact";
}

if (modalEl) {
  modalEl.addEventListener("hidden.bs.modal", function () {
    resetForm();
  });
}


function buildContactCard(contact) {
  var node = cardTemplate.content.cloneNode(true);
  var cardEl = node.querySelector(".contact-card");

  cardEl.dataset.id = contact.id;
  node.querySelector('[data-role="image"]').src = contact.image;
  node.querySelector('[data-role="name"]').textContent = contact.fullName;
  node.querySelector('[data-role="phone"]').textContent = contact.phoneNumber;
  node.querySelector('[data-role="email"]').textContent = contact.emailAddress || "-";
  node.querySelector('[data-role="address"]').textContent = contact.Address || "-";
  node.querySelector('[data-role="group"]').textContent = contact.Group || "-";

  var favIcon = node.querySelector('[data-role="fav-icon"]');
  favIcon.classList.toggle("fa-solid", contact.fav);
  favIcon.classList.toggle("fa-regular", !contact.fav);

  var emargIcon = node.querySelector('[data-role="emarg-icon"]');
  emargIcon.classList.toggle("fa-solid", contact.emarg);
  emargIcon.classList.toggle("fa-regular", !contact.emarg);

  var callLink = node.querySelector('[data-role="call-link"]');
  if (callLink) {
    callLink.href = buildTelHref(contact.phoneNumber);
  }

  var emailLink = node.querySelector('[data-role="email-link"]');
  if (emailLink) {
    var mailtoHref = buildMailtoHref(contact.emailAddress);
    if (mailtoHref) {
      emailLink.href = mailtoHref;
    } else {
   
      emailLink.removeAttribute("href");
      emailLink.classList.add("disabled", "pe-none", "opacity-50");
      emailLink.setAttribute("aria-disabled", "true");
    }
  }

  node.querySelector(".fav-btn").dataset.id = contact.id;
  node.querySelector(".emarg-btn").dataset.id = contact.id;
  node.querySelector(".edit-btn").dataset.id = contact.id;
  node.querySelector(".delete-btn").dataset.id = contact.id;

  return node;
}

function renderContacts(listToRender) {
  var contacts = listToRender || contactList;

  contactsContainer.innerHTML = "";
  noContactsMsg.classList.toggle("d-none", contacts.length > 0);


  if (contacts.length === 0 && contactList.length > 0) {
    noContactsMsg.textContent = "No contacts match your search";
  } else {
    noContactsMsg.textContent = "No contacts yet. Add your first one!";
  }

  var fragment = document.createDocumentFragment();
  contacts.forEach(function (contact) {
    fragment.appendChild(buildContactCard(contact));
  });
  contactsContainer.appendChild(fragment);
}

function filterContacts(query) {
  var q = query.trim().toLowerCase();
  if (q === "") return contactList;

  return contactList.filter(function (c) {
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.phoneNumber.toLowerCase().includes(q) ||
      (c.emailAddress || "").toLowerCase().includes(q)
    );
  });
}

function buildTelHref(phoneNumber) {
  if (!phoneNumber) return "";
 
  var cleaned = phoneNumber.trim().replace(/[^0-9+]/g, "");
  return "tel:" + cleaned;
}

function buildMailtoHref(email) {
  if (!email || email.trim() === "") return "";
  return "mailto:" + email.trim();
}

function buildFavoriteItem(contact) {
  var node = favoriteTemplate.content.cloneNode(true);

  node.querySelector('[data-role="image"]').src = contact.image;
  node.querySelector('[data-role="name"]').textContent = contact.fullName;
  node.querySelector('[data-role="phone"]').textContent = contact.phoneNumber;

  var callLink = node.querySelector('[data-role="call-link"]');
  if (callLink) {
    callLink.href = buildTelHref(contact.phoneNumber);
  }

  return node;
}

function renderFavorites() {
  var favorites = contactList.filter(function (c) {
    return c.fav;
  });

  favoriteContainer.innerHTML = "";
  noFavoritesMsg.classList.toggle("d-none", favorites.length > 0);

  var fragment = document.createDocumentFragment();
  favorites.forEach(function (contact) {
    fragment.appendChild(buildFavoriteItem(contact));
  });
  favoriteContainer.appendChild(fragment);
}



function buildEmergencyItem(contact) {
  var node = emergencyTemplate.content.cloneNode(true);

  node.querySelector('[data-role="image"]').src = contact.image;
  node.querySelector('[data-role="name"]').textContent = contact.fullName;
  node.querySelector('[data-role="phone"]').textContent = contact.phoneNumber;

  var callLink = node.querySelector('[data-role="call-link"]');
  if (callLink) {
    callLink.href = buildTelHref(contact.phoneNumber);
  }

  return node;
}

function renderEmergency() {
  var emergencyContacts = contactList.filter(function (c) {
    return c.emarg;
  });

  emergencyContainer.innerHTML = "";
  noEmergencyMsg.classList.toggle("d-none", emergencyContacts.length > 0);

  var fragment = document.createDocumentFragment();
  emergencyContacts.forEach(function (contact) {
    fragment.appendChild(buildEmergencyItem(contact));
  });
  emergencyContainer.appendChild(fragment);
}


function renderStats() {
  totalCountEl.textContent = contactList.length;
  favoriteCountEl.textContent = contactList.filter(function (c) {
    return c.fav;
  }).length;
  emergencyCountEl.textContent = contactList.filter(function (c) {
    return c.emarg;
  }).length;

  if (contactsSubtitleEl) {
    var count = contactList.length;
    contactsSubtitleEl.textContent =
      "Manage and organize your " + count + (count === 1 ? " contact" : " contacts");
  }
}


contactsContainer.addEventListener("click", function (e) {
  var favBtn = e.target.closest(".fav-btn");
  var emargBtn = e.target.closest(".emarg-btn");
  var deleteBtn = e.target.closest(".delete-btn");
  var editBtn = e.target.closest(".edit-btn");

  if (favBtn) {
    var contact = contactList.find((c) => c.id == favBtn.dataset.id);
    if (contact) contact.fav = !contact.fav;
    renderAll();
  }

  if (emargBtn) {
    var contact2 = contactList.find((c) => c.id == emargBtn.dataset.id);
    if (contact2) contact2.emarg = !contact2.emarg;
    renderAll();
  }

  if (deleteBtn) {
    contactList = contactList.filter((c) => c.id != deleteBtn.dataset.id);
    renderAll();
  }

  if (editBtn) {
    var contactToEdit = contactList.find((c) => c.id == editBtn.dataset.id);
    if (contactToEdit) openEditModal(contactToEdit);
  }
});

searchInput.addEventListener("input", function () {
  var filtered = filterContacts(searchInput.value);
  renderContacts(filtered);
});

function renderAll() {
  saveContacts();
  var filtered = filterContacts(searchInput.value);
  renderContacts(filtered);
  renderFavorites();
  renderEmergency();
  renderStats();
}
renderAll();