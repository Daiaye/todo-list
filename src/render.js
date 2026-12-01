class DisplayController {
    constructor(todoList) {
        this.todoList = todoList
        const container = document.querySelector(".main-container");
        container.addEventListener("click", (e) => this.clickHandlerTodo(e));

        const dialog = document.querySelector(".todo-dialog");
        const form = document.querySelector(".todo-form");

        document.querySelector(".add-button").addEventListener("click", () => {
            dialog.showModal();
        });

        document.querySelector(".cancel-button").addEventListener("click", () => {
            dialog.close();
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const formData = new FormData(form);
            this.todoList.add(
                formData.get("title").trim(),
                formData.get("description").trim(),
                formData.get("dueDate"),
                formData.get("priority")
            );

            form.reset();
            dialog.close();
            this.updateScreen();
        })


    } 
    

    updateScreen() {
        const container = document.querySelector(".main-container");
        container.textContent = "";

        for (const todo of this.todoList.todos) {
            const todoElement = this.createTodoElement(todo)
            container.append(todoElement);
        }
    }

    createTodoElement(todo) {
        const todoContainer = document.createElement("div");
        todoContainer.dataset.id = todo.id;
        todoContainer.dataset.priority = todo.priority.toLowerCase();

        const checkbox = document.createElement("button");
        checkbox.classList.add("todo-checkbox");
        checkbox.classList.toggle("is-completed", todo.isCompleted());
        checkbox.setAttribute("aria-label", todo.isCompleted() ? "Mark incomplete" : "Mark complete");
        checkbox.dataset.action = "toggle";

        const todoTitle = document.createElement("div");
        todoTitle.classList.add("todo-title");
        todoTitle.textContent = todo.title;

        const todoDescription = document.createElement("button");
        todoDescription.textContent = "Details"
        todoDescription.classList.add("todo-details");
        todoDescription.dataset.action = "details";

        const todoDueDate = document.createElement("div");
        let displayDate = "";

        if (todo.dueDate !== "") {
            // Date input format "Year-Month-Day"
            const parts = todo.dueDate.split("-");
            const year = Number(parts[0]);
            const month = Number(parts[1]);
            const day = Number(parts[2]);

            // JavaScript months start at 0, so subtract 1.
            const date = new Date(year, month - 1, day);

            const monthAndDay = new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric"
            }).format(date);

            let suffix = "th";

            // Most days get their ending from the last digit.
            // 11th, 12th, 13th are the exceptions
            if (day % 100 < 11 || day % 100 > 13) {
                if (day % 10 === 1) suffix = "st";
                if (day % 10 === 2) suffix = "nd";
                if (day % 10 === 3) suffix = "rd";
            }

            displayDate = monthAndDay + suffix;
        }

        todoDueDate.textContent = displayDate;

        const todoEdit = document.createElement("button");
        todoEdit.textContent = "Edit"
        todoEdit.dataset.action = "edit";

        const todoDelete = document.createElement("button");
        todoDelete.textContent = "Delete"
        todoDelete.dataset.action = "delete";

        todoContainer.append(checkbox);
        todoContainer.append(todoTitle);
        todoContainer.append(todoDescription);
        todoContainer.append(todoDueDate);
        todoContainer.append(todoEdit);
        todoContainer.append(todoDelete);

        todoContainer.classList.add("todo")

        return todoContainer;
    }

    clickHandlerTodo(e) {
        const button = e.target.closest("button[data-action]");
        if (!button) return

        const todoDiv = button.closest("[data-id]");
        const id = todoDiv.dataset.id;
        const todo = this.todoList.find(id);
        
        switch (button.dataset.action) {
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
        this.updateScreen()
    }
}

export { DisplayController }