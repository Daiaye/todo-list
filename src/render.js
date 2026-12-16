import { createIcons, Pencil, Trash2 } from "lucide";

class DisplayController {
    constructor(todoList) {
        this.todoList = todoList;
        this.container = document.querySelector(".main-container");
        this.dialog = document.querySelector(".todo-dialog");
        this.form = document.querySelector(".todo-form");
        this.todoEditForm = document.querySelector(".todo-edit-form");
        this.todoEditDialog = document.querySelector(".todo-edit-dialog");
        this.todoDetailsDialog = document.querySelector(".todo-details-dialog");
        this.projectForm = document.querySelector(".project-form");
        this.createFormNav = document.querySelector(".create-dialog__nav-links");
        this.projectList = document.querySelector(".project-list");
        this.selectedTodoID = null;
        this.todoEditDialog.querySelector(".cancel-button").addEventListener("click", () => {
            this.todoEditDialog.close()});

        this.bindEvents();
    }

    bindEvents() {
        this.container.addEventListener("click", (event) => {
            this.handleTodoClick(event);
        });

        this.createFormNav.addEventListener("click", (event) => {
            if (!(event.target instanceof Element)) return;

            const button = event.target.closest("[data-create-form]");
            if (!button) return;

            this.showCreateForm(button.dataset.createForm);
        });

        document.querySelector(".add-button").addEventListener("click", () => {
            this.showCreateForm("todo");
            this.dialog.showModal();
        });

        this.dialog.querySelectorAll(".cancel-button").forEach((button) => {
            button.addEventListener("click", () => {
                this.dialog.close();
            });
        });

        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.addTodoFromForm();
        });

        this.todoEditForm.addEventListener("submit", (event) => {
            event.preventDefault();
            this.updateTodo();
        });

        this.projectForm.addEventListener("submit", (event) => {
            event.preventDefault();
            this.addProjectFromForm();
        });

        const projectTitleInput = this.projectForm.elements.namedItem("title");
        projectTitleInput.addEventListener("input", () => {
            projectTitleInput.setCustomValidity("");
        });
    }

    showCreateForm(type) {
        const isTodoForm = type === "todo";
        this.form.hidden = !isTodoForm;
        this.projectForm.hidden = isTodoForm;

        this.createFormNav.querySelectorAll("[data-create-form]").forEach((button) => {
            button.classList.toggle("is-active", button.dataset.createForm === type);
        });
    }

    updateScreen() {
        this.container.replaceChildren(
            ...this.todoList.todos.map((todo) => this.createTodoElement(todo)),
        );

        createIcons({ icons: { Pencil, Trash2 } });
        this.projectList.replaceChildren(
            ...this.todoList.projects.map((project) => {
                const projectElement = document.createElement("li");
                projectElement.textContent = project.title;
                return projectElement;
            }),
        );
    }

    addTodoFromForm() {
        const formData = new FormData(this.form);

        this.todoList.add(
            formData.get("title").trim(),
            formData.get("description").trim(),
            formData.get("dueDate"),
            formData.get("priority"),
        );

        this.form.reset();
        this.dialog.close();
        this.updateScreen();
    }

    addProjectFromForm() {
        const titleInput = this.projectForm.elements.namedItem("title");
        const title = titleInput.value.trim();
        titleInput.setCustomValidity(title ? "" : "Enter a project name.");
        if (!this.projectForm.reportValidity()) return;

        this.todoList.createProject(title);
        this.projectForm.reset();
        this.dialog.close();
        this.updateScreen();
    }

    updateTodo() {
        const formData = new FormData(this.todoEditForm);

        const todoToUpdate = this.todoList.find(this.selectedTodoID);
        todoToUpdate.title = formData.get("title").trim();
        todoToUpdate.description = formData.get("description").trim();
        todoToUpdate.dueDate = formData.get("dueDate");
        todoToUpdate.priority = formData.get("priority");


        this.todoEditForm.reset();
        this.todoEditDialog.close();
        this.updateScreen();
    }

    createTodoElement(todo) {
        const todoContainer = document.createElement("div");
        todoContainer.dataset.id = todo.id;
        todoContainer.dataset.priority = todo.priority.toLowerCase();
        todoContainer.classList.add("todo");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.isCompleted();
        checkbox.dataset.action = "toggle";
        checkbox.classList.add("todo-checkbox");
        checkbox.setAttribute("aria-label", `Toggle ${todo.title}`);

        const todoTitle = document.createElement("div");
        todoTitle.classList.add("todo-title");
        todoTitle.classList.toggle("completed", todo.isCompleted());
        todoTitle.textContent = todo.title;

        const todoDescription = document.createElement("button");
        todoDescription.type = "button";
        todoDescription.textContent = "Details";
        todoDescription.classList.add("todo-details");
        todoDescription.dataset.action = "details";
        todoDescription.setAttribute("aria-label", `View details for ${todo.title}`);

        const todoDueDate = document.createElement("div");
        todoDueDate.textContent = this.formatDueDate(todo.dueDate);

        const todoEdit = document.createElement("button");
        todoEdit.type = "button";
        todoEdit.append(this.createIcon("pencil"));
        todoEdit.classList.add("todo-icon-button");
        todoEdit.dataset.action = "edit";
        todoEdit.setAttribute("aria-label", `Edit ${todo.title}`);

        const todoDelete = document.createElement("button");
        todoDelete.type = "button";
        todoDelete.append(this.createIcon("trash-2"));
        todoDelete.classList.add("todo-icon-button");
        todoDelete.dataset.action = "delete";
        todoDelete.setAttribute("aria-label", `Delete ${todo.title}`);

        todoContainer.append(
            checkbox,
            todoTitle,
            todoDescription,
            todoDueDate,
            todoEdit,
            todoDelete,
        );

        return todoContainer;
    }

    createIcon(name) {
        const icon = document.createElement("i");
        icon.dataset.lucide = name;
        return icon;
    }

    formatDueDate(dueDate) {
        if (!dueDate) {
            return "";
        }

        const [year, month, day] = dueDate.split("-").map(Number);
        const date = new Date(year, month - 1, day);

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        const monthAndDay = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
        }).format(date);

        const remainder = day % 100;
        let suffix = "th";

        if (remainder < 11 || remainder > 13) {
            if (day % 10 === 1) suffix = "st";
            if (day % 10 === 2) suffix = "nd";
            if (day % 10 === 3) suffix = "rd";
        }

        return `${monthAndDay}${suffix}`;
    }

    displayTodoDetails() {
        const todo = this.todoList.find(this.selectedTodoID);
        if (!todo) return;

        const div = document.createElement("div");
        const h2 = document.createElement("h2");
        h2.textContent = todo.title;

        const priority = document.createElement("p");
        priority.textContent = `Priority: ${todo.priority}`;

        const dueDate = document.createElement("p");
        dueDate.textContent = `Due date: ${this.formatDueDate(todo.dueDate)}`;

        const details = document.createElement("p");
        details.textContent = `Details: ${todo.description}`;

        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.textContent = "Close";
        closeButton.classList.add("todo-details-close");
        closeButton.addEventListener("click", () => {
            this.todoDetailsDialog.close();
        });

        div.append(h2, priority, dueDate, details, closeButton);
        this.todoDetailsDialog.replaceChildren(div);
    }

    handleTodoClick(event) {
        if (!(event.target instanceof Element)) return;

        const actionElement = event.target.closest("[data-action]");
        if (!actionElement) return;

        const todoDiv = actionElement.closest("[data-id]");
        if (!todoDiv) return;

        const id = todoDiv.dataset.id;
        this.selectedTodoID = id;
        const todo = this.todoList.find(id);
        if (!todo) return;

        switch (actionElement.dataset.action) {
            case "toggle":
                todo.toggle();
                break;
            case "details":
                this.displayTodoDetails();
                this.todoDetailsDialog.showModal();
                break;
            case "edit":
                this.todoEditForm.elements.namedItem("title").value = todo.title;
                this.todoEditForm.elements.namedItem("description").value = todo.description;
                this.todoEditForm.elements.namedItem("dueDate").value = todo.dueDate;
                this.todoEditForm.elements.namedItem("priority").value = todo.priority;
                this.todoEditDialog.showModal();
                break;
            case "delete":
                this.todoList.delete(id);
                break;
        }

        this.updateScreen();
    }
}

export { DisplayController };
