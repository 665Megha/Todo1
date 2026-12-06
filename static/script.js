
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskList = document.getElementById("taskList");
const message = document.getElementById("message");

const addTaskBtn = document.getElementById("addTaskBtn");


// Show messages
function showMessage(text) {
    message.textContent = text;

    setTimeout(() => {
        message.textContent = "";
    }, 3000);
}


// API request helper
async function apiRequest(url, method = "GET", body = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }

    return data;
}


// Load all tasks
async function loadTasks() {

    taskList.textContent = "Loading tasks...";

    try {

        const tasks = await apiRequest("/api/tasks");

        taskList.replaceChildren();

        document.getElementById("totalTasks").textContent =
            tasks.length;

        const completed = tasks.filter(
            task => Boolean(task.completed)
        ).length;

        document.getElementById("completedTasks").textContent =
            completed;

        document.getElementById("pendingTasks").textContent =
            tasks.length - completed;


        if (tasks.length === 0) {

            const empty = document.createElement("p");
            empty.className = "empty-message";
            empty.textContent = "No tasks yet. Add your first task!";

            taskList.appendChild(empty);

            return;
        }


        tasks.forEach(task => {

            const taskItem = document.createElement("div");
            taskItem.className = "task-item";

            const taskInfo = document.createElement("div");
            taskInfo.className = "task-info";

            if (Boolean(task.completed)) {
                taskInfo.classList.add("completed");
            }

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "No description";

            taskInfo.appendChild(title);
            taskInfo.appendChild(description);


            const actions = document.createElement("div");
            actions.className = "task-actions";


            // Complete button
            const completeBtn = document.createElement("button");

            completeBtn.className = "complete-btn";

            completeBtn.textContent = task.completed
                ? "Undo"
                : "Complete";

            completeBtn.addEventListener("click", async () => {

                try {

                    await apiRequest(
                        `/api/tasks/${task.id}`,
                        "PUT",
                        {
                            title: task.title,
                            description: task.description || "",
                            completed: !Boolean(task.completed)
                        }
                    );

                    showMessage("Task status updated!");
                    loadTasks();

                } catch (error) {
                    showMessage(error.message);
                }
            });


            // Edit button
            const editBtn = document.createElement("button");

            editBtn.className = "edit-btn";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", async () => {

                const newTitle = prompt(
                    "Edit task title:",
                    task.title
                );

                if (newTitle === null) {
                    return;
                }

                const trimmedTitle = newTitle.trim();

                if (!trimmedTitle) {
                    showMessage("Task title cannot be empty");
                    return;
                }

                const newDescription = prompt(
                    "Edit description:",
                    task.description || ""
                );

                if (newDescription === null) {
                    return;
                }

                try {

                    await apiRequest(
                        `/api/tasks/${task.id}`,
                        "PUT",
                        {
                            title: trimmedTitle,
                            description: newDescription.trim(),
                            completed: Boolean(task.completed)
                        }
                    );

                    showMessage("Task updated successfully!");
                    loadTasks();

                } catch (error) {
                    showMessage(error.message);
                }
            });


            // Delete button
            const deleteBtn = document.createElement("button");

            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", async () => {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this task?"
                );

                if (!confirmDelete) {
                    return;
                }

                try {

                    await apiRequest(
                        `/api/tasks/${task.id}`,
                        "DELETE"
                    );

                    showMessage("Task deleted successfully!");
                    loadTasks();

                } catch (error) {
                    showMessage(error.message);
                }
            });


            actions.appendChild(completeBtn);
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            taskItem.appendChild(taskInfo);
            taskItem.appendChild(actions);

            taskList.appendChild(taskItem);

        });

    } catch (error) {

        taskList.textContent = "Unable to load tasks: " + error.message;

    }
}


// Add a new task
async function addTask() {

    const title = taskTitle.value.trim();

    const description = taskDescription.value.trim();

    if (!title) {
        showMessage("Please enter a task title!");
        return;
    }

    try {

        await apiRequest(
            "/api/tasks",
            "POST",
            {
                title: title,
                description: description
            }
        );

        taskTitle.value = "";
        taskDescription.value = "";

        showMessage("Task added successfully!");

        loadTasks();

    } catch (error) {

        showMessage(error.message);

    }
}


// Add button click
addTaskBtn.addEventListener("click", addTask);


// Load tasks when website opens
loadTasks();
