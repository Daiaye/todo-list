import { createIcons, Pencil, Trash2 } from "lucide";

class DisplayController {
    constructor(todoList) {
        this.todoList = todoList;
        this.container = document.querySelector(".main-container");
        this.dialog = document.querySelector(".todo-dialog");
        this.form = document.querySelector(".todo-form");

        this.bindEvents();
    }

    bindEvents() {
        this.container.addEventListener("click", (event) => {
            this.handleTodoClick(event);
        });

        document.querySelector(".add-button").addEventListener("click", () => {
            this.dialog.showModal();
        });

        document.querySelector(".cancel-button").addEventListener("click", () => {
            this.dialog.close();
        });

        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.addTodoFromForm();
        });
    }

    updateScreen() {
        this.container.replaceChildren(
            ...this.todoList.todos.map((todo) => this.createTodoElement(todo)),
        );

        createIcons({ icons: { Pencil, Trash2 } });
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

    handleTodoClick(event) {
        if (!(event.target instanceof Element)) return;

        const actionElement = event.target.closest("[data-action]");
        if (!actionElement) return;

        const todoDiv = actionElement.closest("[data-id]");
        if (!todoDiv) return;

        const id = todoDiv.dataset.id;
        const todo = this.todoList.find(id);
        if (!todo) return;

        switch (actionElement.dataset.action) {
            case "toggle":
                todo.toggle();
                break;
            case "details":
                alert(todo.description);
                break;
            case "edit":
                alert("edit pop up");
                break;
            case "delete":
                this.todoList.delete(id);
                break;
        }

        this.updateScreen();
    }
}

export { DisplayController };
