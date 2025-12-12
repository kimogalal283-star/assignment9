        // المتغيرات العامة
        var contacts = [];
        var editingId = null;
        var currentAvatar = "";
        var bsModalInstance = null; // لتخزين كائن المودال

        // تحميل البيانات
        function loadContacts() {
            var data = localStorage.getItem("contacts");
            contacts = data ? JSON.parse(data) : [];
        }

        function saveContacts() {
            localStorage.setItem("contacts", JSON.stringify(contacts));
        }

        // توليد ID عشوائي
        function generateId() {
            return `contact_${new Date().getTime()}_${Math.floor(Math.random() * 1000)}`;
        }

        // الحصول على الأحرف الأولى
        function getInitials(name) {
            if (!name) return "?";
            var parts = name.trim().split(" ");
            if (parts.length >= 2) return parts[0][0].toUpperCase() + parts[parts.length - 1][0].toUpperCase();
            return parts[0][0].toUpperCase();
        }

        // دوال المودال (المشكلة كانت هنا)
        function openModal() {
            editingId = null;
            currentAvatar = "";
            document.getElementById("modalTitle").textContent = "Add New Contact";
            document.getElementById("contactForm").reset();
            document.getElementById("contactId").value = "";
            
            // Reset Avatar
            var preview = document.getElementById("avatarPreview");
            preview.innerHTML = '<i class="fa-solid fa-user"></i>';
            preview.className = "rounded-circle bg-primary bg-gradient d-flex align-items-center justify-content-center text-white fw-bold shadow-sm";
            preview.style.width = "120px"; preview.style.height = "120px"; preview.style.fontSize = "2.5rem";

            // Open Bootstrap Modal correctly
            var modalEl = document.getElementById('contactModal');
            bsModalInstance = new bootstrap.Modal(modalEl);
            bsModalInstance.show();
        }

        function closeModal() {
            if (bsModalInstance) {
                bsModalInstance.hide();
            }
            document.getElementById("contactForm").reset();
            editingId = null;
            currentAvatar = "";
        }

        // إضافة جهة اتصال
        function addContact(data) {
            var newContact = {
                id: generateId(),
                name: data.name,
                phone: data.phone,
                email: data.email || "",
                address: data.address || "",
                notes: data.notes || "",
                group: data.group || "",
                avatar: data.avatar || "",
                isFavorite: data.isFavorite || false,
                isEmergency: data.isEmergency || false,
                createdAt: new Date().toISOString()
            };
            contacts.push(newContact);
            saveContacts();
            renderAll();
        }

        // تحديث جهة اتصال
        function updateContact(id, data) {
            var index = contacts.findIndex(c => c.id === id);
            if (index !== -1) {
                contacts[index] = { ...contacts[index], ...data };
                saveContacts();
                renderAll();
            }
        }

        // تحضير المودال للتعديل
        window.editContactHandler = function(id) {
            var contact = contacts.find(c => c.id === id);
            if (contact) {
                editingId = id;
                document.getElementById("modalTitle").textContent = "Edit Contact";
                document.getElementById("contactId").value = contact.id;
                document.getElementById("contactName").value = contact.name;
                document.getElementById("contactPhone").value = contact.phone;
                document.getElementById("contactEmail").value = contact.email;
                document.getElementById("contactAddress").value = contact.address;
                document.getElementById("contactNotes").value = contact.notes;
                document.getElementById("contactGroup").value = contact.group;
                document.getElementById("contactFavorite").checked = contact.isFavorite;
                document.getElementById("contactEmergency").checked = contact.isEmergency;
                currentAvatar = contact.avatar;

                var preview = document.getElementById("avatarPreview");
                if (contact.avatar) {
                    preview.innerHTML = `<img src="${contact.avatar}" class="rounded-circle object-fit-cover" style="width: 100%; height: 100%;">`;
                } else {
                    preview.innerHTML = getInitials(contact.name);
                }

                var modalEl = document.getElementById('contactModal');
                bsModalInstance = new bootstrap.Modal(modalEl);
                bsModalInstance.show();
            }
        };

        // حذف جهة اتصال
        window.deleteContactHandler = function(id) {
            var contact = contacts.find(c => c.id === id);
            if (!contact) return;
            
            Swal.fire({
                title: "Delete Contact?",
                text: `Delete ${contact.name}?`,
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#dc2626",
                confirmButtonText: "Yes, delete"
            }).then((result) => {
                if (result.isConfirmed) {
                    contacts = contacts.filter(c => c.id !== id);
                    saveContacts();
                    renderAll();
                    Swal.fire("Deleted!", "", "success");
                }
            });
        };

        // تبديل المفضلة
        window.toggleFavorite = function(id) {
            var contact = contacts.find(c => c.id === id);
            if (contact) {
                contact.isFavorite = !contact.isFavorite;
                saveContacts();
                renderAll();
            }
        };

        // تبديل الطوارئ
        window.toggleEmergency = function(id) {
            var contact = contacts.find(c => c.id === id);
            if (contact) {
                contact.isEmergency = !contact.isEmergency;
                saveContacts();
                renderAll();
            }
        };

         // إرسال إيميل
         window.emailContact = function(email) {
            if(!email) return;
            window.location.href = "mailto:" + email;
        }


        // حفظ النموذج
        document.getElementById("contactForm").addEventListener("submit", function(e) {
            e.preventDefault();
            
            var name = document.getElementById("contactName").value.trim();
            var phone = document.getElementById("contactPhone").value.trim();
            
            // التحقق من صحة البيانات
            if (!name) { Swal.fire("Error", "Name is required", "error"); return; }
            if (!phone) { Swal.fire("Error", "Phone is required", "error"); return; }

            // التحقق من تكرار الرقم
            var exists = contacts.find(c => c.phone === phone && c.id !== editingId);
            if (exists) { Swal.fire("Error", "Phone number already exists", "error"); return; }

            var formData = {
                name: name,
                phone: phone,
                email: document.getElementById("contactEmail").value.trim(),
                address: document.getElementById("contactAddress").value.trim(),
                notes: document.getElementById("contactNotes").value.trim(),
                group: document.getElementById("contactGroup").value,
                isFavorite: document.getElementById("contactFavorite").checked,
                isEmergency: document.getElementById("contactEmergency").checked,
                avatar: currentAvatar
            };

            if (editingId) {
                updateContact(editingId, formData);
                Swal.fire("Updated", "Contact updated successfully", "success");
            } else {
                addContact(formData);
                Swal.fire("Added", "Contact added successfully", "success");
            }
            
            closeModal();
        });

        // معالجة رفع الصورة
        document.getElementById("avatarInput").addEventListener("change", function(e) {
            var file = e.target.files[0];
            if (file) {
                // في التطبيق الحقيقي يجب رفع الصورة للخادم. هنا سنستخدم اسم وهمي للمحاكاة
                // أو نستخدم FileReader لعرضها محلياً
                var reader = new FileReader();
                reader.onload = function(event) {
                    currentAvatar = event.target.result; // Base64 string for local demo
                    document.getElementById("avatarPreview").innerHTML = `<img src="${currentAvatar}" class="rounded-circle object-fit-cover" style="width: 100%; height: 100%;">`;
                }
                reader.readAsDataURL(file);
            }
        });

        // البحث
        document.getElementById("searchInput").addEventListener("input", function(e) {
            var term = e.target.value.toLowerCase();
            var filtered = contacts.filter(c => 
                c.name.toLowerCase().includes(term) || 
                c.phone.includes(term) || 
                (c.email && c.email.toLowerCase().includes(term))
            );
            renderGrid(filtered);
        });

        // === دوال العرض (Rendering) ===

        function renderAll() {
            renderGrid(contacts);
            renderFavorites();
            renderEmergency();
            renderStats();
        }

        function renderStats() {
            var total = contacts.length;
            var fav = contacts.filter(c => c.isFavorite).length;
            var emg = contacts.filter(c => c.isEmergency).length;
            
            var html = `
                <div class="col-12 col-md-4"><div class="bg-white rounded-4 p-3 border shadow-sm h-100 d-flex align-items-center gap-3">
                    <div class="rounded-3 bg-primary bg-gradient d-flex align-items-center justify-content-center shadow-sm" style="width:48px;height:48px"><i class="fa-solid fa-users text-white fs-5"></i></div>
                    <div><p class="text-muted fw-medium text-uppercase small mb-0">Total</p><p class="h4 fw-bold text-dark mb-0">${total}</p></div>
                </div></div>
                <div class="col-12 col-md-4"><div class="bg-white rounded-4 p-3 border shadow-sm h-100 d-flex align-items-center gap-3">
                    <div class="rounded-3 bg-warning bg-gradient d-flex align-items-center justify-content-center shadow-sm" style="width:48px;height:48px"><i class="fa-solid fa-star text-white fs-5"></i></div>
                    <div><p class="text-muted fw-medium text-uppercase small mb-0">Favorites</p><p class="h4 fw-bold text-dark mb-0">${fav}</p></div>
                </div></div>
                <div class="col-12 col-md-4"><div class="bg-white rounded-4 p-3 border shadow-sm h-100 d-flex align-items-center gap-3">
                    <div class="rounded-3 bg-danger bg-gradient d-flex align-items-center justify-content-center shadow-sm" style="width:48px;height:48px"><i class="fa-solid fa-heart-pulse text-white fs-5"></i></div>
                    <div><p class="text-muted fw-medium text-uppercase small mb-0">Emergency</p><p class="h4 fw-bold text-dark mb-0">${emg}</p></div>
                </div></div>
            `;
            document.querySelector("#quick-stats .grid").innerHTML = html;
            
            var headerSub = document.getElementById("header-subtitle");
            if(headerSub) headerSub.textContent = `Manage your ${total} contacts`;
        }

        function getCardHTML(c) {
            var initials = getInitials(c.name);
            var avatarHTML = c.avatar 
                ? `<img src="${c.avatar}" class="rounded-4 object-fit-cover" style="width: 56px; height: 56px;">`
                : `<div class="rounded-4 bg-primary bg-gradient d-flex align-items-center justify-content-center text-white fw-bold shadow-sm" style="width: 56px; height: 56px;">${initials}</div>`;
            
            var favClass = c.isFavorite ? "text-warning bg-warning-subtle" : "text-secondary bg-light";
            var emgClass = c.isEmergency ? "text-danger bg-danger-subtle" : "text-secondary bg-light";
            var favIcon = c.isFavorite ? "fa-solid fa-star" : "fa-regular fa-star";
            var emgIcon = c.isEmergency ? "fa-solid fa-heart-pulse" : "fa-regular fa-heart";
            
            // Badges
            var emgBadge = c.isEmergency ? `<div class="position-absolute badge rounded-circle bg-danger border border-2 border-white d-flex align-items-center justify-content-center" style="width:20px;height:20px;bottom:-5px;right:-5px"><i class="fa-solid fa-heart-pulse text-white" style="font-size:10px"></i></div>` : "";
            var favBadge = c.isFavorite ? `<div class="position-absolute badge rounded-circle bg-warning border border-2 border-white d-flex align-items-center justify-content-center" style="width:20px;height:20px;top:-5px;right:-5px"><i class="fa-solid fa-star text-white" style="font-size:10px"></i></div>` : "";

            return `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="card h-100 border-0 shadow-sm rounded-4 contact-card">
                    <div class="card-body pb-2">
                        <div class="d-flex align-items-start gap-3">
                            <div class="position-relative flex-shrink-0">
                                ${avatarHTML} ${emgBadge} ${favBadge}
                            </div>
                            <div class="flex-grow-1 min-width-0 pt-1">
                                <h5 class="fw-bold text-dark mb-1 text-truncate fs-6">${c.name}</h5>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="rounded-1 bg-primary-subtle d-flex align-items-center justify-content-center flex-shrink-0" style="width:24px;height:24px"><i class="fa-solid fa-phone text-primary" style="font-size:10px"></i></div>
                                    <span class="text-muted small">${c.phone}</span>
                                </div>
                            </div>
                        </div>
                        <div class="mt-3">
                            ${c.email ? `<div class="d-flex align-items-center gap-2 mb-1"><i class="fa-solid fa-envelope text-info small ms-1"></i> <span class="text-secondary small text-truncate">${c.email}</span></div>` : ''}
                            ${c.address ? `<div class="d-flex align-items-center gap-2"><i class="fa-solid fa-location-dot text-success small ms-1"></i> <span class="text-secondary small text-truncate">${c.address}</span></div>` : ''}
                        </div>
                        <div class="d-flex flex-wrap gap-2 mt-3">
                             ${c.group ? `<span class="badge bg-light text-secondary border fw-medium text-capitalize">${c.group}</span>` : ''}
                             ${c.isEmergency ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle fw-medium">Emergency</span>` : ''}
                        </div>
                    </div>
                    <div class="card-footer bg-light border-top border-light-subtle px-3 py-2 d-flex justify-content-between">
                         <div class="d-flex gap-2">
                            <a href="tel:${c.phone}" class="btn btn-sm btn-light bg-success-subtle text-success border-0" style="width:36px;height:36px;display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-phone"></i></a>
                            ${c.email ? `<button onclick="emailContact('${c.email}')" class="btn btn-sm btn-light bg-info-subtle text-info border-0" style="width:36px;height:36px;display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-envelope"></i></button>` : ''}
                         </div>
                         <div class="d-flex gap-2">
                            <button onclick="toggleFavorite('${c.id}')" class="btn btn-sm btn-light border-0 ${favClass}" style="width:36px;height:36px;display:flex;align-items:center;justify-content:center"><i class="${favIcon}"></i></button>
                            <button onclick="toggleEmergency('${c.id}')" class="btn btn-sm btn-light border-0 ${emgClass}" style="width:36px;height:36px;display:flex;align-items:center;justify-content:center"><i class="${emgIcon}"></i></button>
                            <button onclick="editContactHandler('${c.id}')" class="btn btn-sm btn-light text-secondary border-0" style="width:36px;height:36px;display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-pen"></i></button>
                            <button onclick="deleteContactHandler('${c.id}')" class="btn btn-sm btn-light text-secondary border-0 hover-text-danger" style="width:36px;height:36px;display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-trash"></i></button>
                         </div>
                    </div>
                </div>
            </div>`;
        }

        function renderGrid(list) {
            var grid = document.querySelector("#contacts-grid .grid");
            if (list.length === 0) {
                grid.innerHTML = '<div class="col-12 text-center py-5"><div class="mx-auto mb-3 bg-light rounded-4 d-flex align-items-center justify-content-center" style="width:80px;height:80px"><i class="fa-solid fa-address-book text-secondary display-6"></i></div><p class="text-secondary">No contacts found</p></div>';
            } else {
                grid.innerHTML = list.map(c => getCardHTML(c)).join("");
            }
        }

        function renderSideList(list, elementId, isMobileId) {
            var container = document.querySelector(`#${elementId} .space-y-3`);
            var containerMobile = document.querySelector(`#${isMobileId} .grid`);
            
            if (list.length === 0) {
                var empty = '<p class="text-muted small text-center py-3">No contacts</p>';
                if(container) container.innerHTML = empty;
                if(containerMobile) containerMobile.innerHTML = empty;
                return;
            }

            var html = list.map(c => {
                var initials = getInitials(c.name);
                var img = c.avatar 
                    ? `<img src="${c.avatar}" class="rounded-3 object-fit-cover" style="width: 40px; height: 40px;">`
                    : `<div class="rounded-3 bg-primary bg-gradient d-flex align-items-center justify-content-center text-white small fw-bold" style="width: 40px; height: 40px;">${initials}</div>`;
                
                return `
                <div class="d-flex align-items-center gap-3 p-2 rounded-3 hover-bg-light border border-light-subtle">
                    <div class="flex-shrink-0">${img}</div>
                    <div class="flex-grow-1 min-width-0">
                        <h6 class="mb-0 text-dark small text-truncate fw-medium">${c.name}</h6>
                        <p class="mb-0 text-muted extra-small text-truncate" style="font-size:11px">${c.phone}</p>
                    </div>
                    <a href="tel:${c.phone}" class="btn btn-sm btn-light bg-success-subtle text-success border-0 d-flex align-items-center justify-content-center" style="width:32px;height:32px"><i class="fa-solid fa-phone small"></i></a>
                </div>`;
            }).join("");

            if(container) container.innerHTML = html;
            if(containerMobile) containerMobile.innerHTML = html; // Simplified for mobile (same layout)
        }

        function renderFavorites() {
            renderSideList(contacts.filter(c => c.isFavorite), "favorites-section", "favorites-section-mobile");
        }

        function renderEmergency() {
            renderSideList(contacts.filter(c => c.isEmergency), "emergency-contacts", "emergency-contacts-mobile");
        }

        // تهيئة التطبيق
        document.addEventListener("DOMContentLoaded", function() {
            loadContacts();
            renderAll();
            
            document.getElementById("addContactBtn").addEventListener("click", openModal);
        });
