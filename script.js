// ==========================================
// THÀNH PHẦN 1: QUẢN LÝ CÔNG VIỆC (INDEX)
// ==========================================
const taskList = document.getElementById("taskList");
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Chỉ chạy renderTasks nếu trang đó có chứa bảng danh sách công việc (trang index.html)
if (taskList) {
    renderTasks();
}

function addTask() {
    const taskInput = document.getElementById("taskInput");
    const descriptionInput = document.getElementById("descriptionInput");
    const priorityInput = document.getElementById("priorityInput");
    const dateInput = document.getElementById("dateInput");

    const taskText = taskInput.value.trim();
    const description = descriptionInput.value.trim();
    const priority = priorityInput.value;
    const taskDate = dateInput.value;

    if (taskText === "") {
        alert("Vui lòng nhập tên công việc!");
        return;
    }

    const task = {
        name: taskText,
        description: description,
        priority: priority,
        date: taskDate,
        completed: false
    };

    tasks.push(task);
    saveTasks();
    renderTasks();

    taskInput.value = "";
    descriptionInput.value = "";
    dateInput.value = "";
}

function renderTasks() {
    if (!taskList) return;
    taskList.innerHTML = "";

    tasks.forEach((task, index) => {
        let priorityClass = "";
        if (task.priority === "Cao") {
            priorityClass = "high";
        } else if (task.priority === "Trung bình") {
            priorityClass = "medium";
        } else {
            priorityClass = "low";
        }

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td class="task-name">${task.name}</td>
            <td>${task.description}</td>
            <td><span class="priority ${priorityClass}">${task.priority}</span></td>
            <td>${task.date}</td>
            <td><span class="status ${task.completed ? 'done' : 'working'}">${task.completed ? 'Hoàn thành' : 'Đang làm'}</span></td>
            <td>
                <button class="btn btn-success btn-sm me-1" onclick="completeTask(${index})">Hoàn thành</button>
                <button class="btn btn-primary btn-sm me-1" onclick="editTask(${index})">Sửa</button>
                <button class="btn btn-danger btn-sm" onclick="deleteTask(${index})">Xóa</button>
            </td>
        `;
        taskList.appendChild(row);
    });
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
    // Nếu đang ở trang thống kê hoặc có cơ chế cập nhật realtime thì chạy lại thống kê
    if (document.getElementById("totalTask")) renderStatistics();
}

function completeTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
    if (document.getElementById("totalTask")) renderStatistics();
}

function editTask(index) {

    const newName = prompt(
        "Tên công việc:",
        tasks[index].name
    );

    if (newName === null) return;

    const newDescription = prompt(
        "Mô tả:",
        tasks[index].description
    );

    if (newDescription === null) return;

    const newPriority = prompt(
        "Mức độ ưu tiên (Cao/Trung bình/Thấp):",
        tasks[index].priority
    );

    if (newPriority === null) return;

    const newDate = prompt(
        "Hạn hoàn thành (YYYY-MM-DD):",
        tasks[index].date
    );

    if (newDate === null) return;

    tasks[index].name = newName;
    tasks[index].description = newDescription;
    tasks[index].priority = newPriority;
    tasks[index].date = newDate;

    saveTasks();
    renderTasks();
}

function searchTask() {
    const input = document.getElementById("searchInput").value.toLowerCase();
    const rows = document.querySelectorAll("#taskList tr");

    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        if (text.includes(input)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// ==========================================
// THÀNH PHẦN 2: ĐĂNG KÝ & ĐĂNG NHẬP (AUTH)
// ==========================================
function handleRegister() {
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value.trim();

    if (name === "" || email === "" || password === "") {
        alert("Vui lòng điền đầy đủ thông tin!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];
    const isExist = users.some(user => user.email === email);
    if (isExist) {
        alert("Email này đã được đăng ký tài khoản khác!");
        return;
    }

    users.push({ name: name, email: email, password: password });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Đăng ký tài khoản thành công!");
    window.location.href = "login.html";
}

function handleLogin() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    if (email === "" || password === "") {
        alert("Vui lòng điền email và mật khẩu!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const userFound = users.find(user => user.email === email && user.password === password);

    if (userFound) {
        localStorage.setItem("currentUser", JSON.stringify(userFound));
        alert("Đăng nhập thành công!");
        window.location.href = "index.html";
    } else {
        alert("Email hoặc mật khẩu không chính xác!");
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    alert("Đã đăng xuất tài khoản!");
    window.location.reload();
}

// Kiểm tra và hiển thị trạng thái đăng nhập trên Navbar toàn cục
document.addEventListener("DOMContentLoaded", () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    
    if (currentUser && loginLink && registerLink) {
        loginLink.innerHTML = `<a class="nav-link text-warning fw-bold" href="#"><i class="fa-solid fa-user"></i> Xin chào, ${currentUser.name}</a>`;
        registerLink.innerHTML = `<a class="nav-link" href="#" onclick="logout()">Đăng Xuất</a>`;
    }
    
    // Nếu đang ở trang thống kê thì tự động tính toán số liệu luôn
    if (document.getElementById("totalTask")) {
        renderStatistics();
    }
});


// ==========================================
// THÀNH PHẦN 3: THỐNG KÊ (STATISTICS)
// ==========================================
function renderStatistics() {
    const totalTaskEl = document.getElementById("totalTask");
    const completedTaskEl = document.getElementById("completedTask");
    const pendingTaskEl = document.getElementById("pendingTask");

    if (totalTaskEl && completedTaskEl && pendingTaskEl) {
        const completed = tasks.filter(task => task.completed);
        totalTaskEl.innerText = tasks.length;
        completedTaskEl.innerText = completed.length;
        pendingTaskEl.innerText = tasks.length - completed.length;
    }
}