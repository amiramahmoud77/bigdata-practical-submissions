const API_URL = "/api/students";

const studentForm = document.getElementById("studentForm");
const studentsTable = document.getElementById("studentsTable");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");
const majorInput = document.getElementById("major");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");

let editingId = null;


// ==========================
// READ - عرض الطلاب
// ==========================

async function getStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students = await response.json();

        displayStudents(students);

    } catch (error) {

        console.error(error);

        alert("Cannot connect to server");

    }
}


// ==========================
// عرض البيانات داخل الجدول
// ==========================

function displayStudents(students) {

    studentsTable.innerHTML = "";

    if (students.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.className = "empty-message";
        cell.textContent = "No students found";

        row.appendChild(cell);
        studentsTable.appendChild(row);

        return;
    }

    students.forEach(student => {

        const row = document.createElement("tr");

        [student.name, student.email, student.age, student.major]
            .forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            editStudent(student);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student._id);
        });

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);

        row.appendChild(actionsCell);

        studentsTable.appendChild(row);

    });

}


// ==========================
// CREATE - إضافة طالب
// ==========================

studentForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const studentData = {

        name: nameInput.value.trim(),

        email: emailInput.value.trim(),

        age: Number(ageInput.value),

        major: majorInput.value.trim()

    };

    try {

        const url = editingId
            ? `${API_URL}/${editingId}`
            : API_URL;

        const method = editingId ? "PATCH" : "POST";

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(studentData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || result.message);
        }

        alert(result.message);

        resetForm();

        getStudents();

    } catch (error) {

        alert(error.message);

    }

});


// ==========================
// UPDATE - تجهيز التعديل
// ==========================

function editStudent(student) {

    editingId = student._id;

    nameInput.value = student.name;

    emailInput.value = student.email;

    ageInput.value = student.age;

    majorInput.value = student.major;

    formTitle.textContent = "Edit Student";

    submitBtn.textContent = "Update Student";

    cancelBtn.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ==========================
// DELETE - حذف طالب
// ==========================

async function deleteStudent(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE"

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert(result.message);

        getStudents();

    } catch (error) {

        alert(error.message);

    }

}


// ==========================
// إعادة ضبط الفورم
// ==========================

function resetForm() {

    studentForm.reset();

    editingId = null;

    formTitle.textContent = "Add New Student";

    submitBtn.textContent = "Add Student";

    cancelBtn.hidden = true;

}


// زر إلغاء التعديل

cancelBtn.addEventListener("click", resetForm);


// تحميل الطلاب عند فتح الصفحة

getStudents();