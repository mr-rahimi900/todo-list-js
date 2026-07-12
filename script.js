const openModalButton = document.querySelector(".open-modal-button");
const modalScreen = document.querySelector(".modal-screen");
const closeModalX = document.querySelector(".close-modal-x");
const cancelButton = document.querySelector(".cancel");
const inputTodo = document.querySelector(".input");
const createButton = document.querySelector(".create");
const todoContainer = document.querySelector(".todos-container");
const sortBtns = document.querySelectorAll(".sort-menu button");
const sortTypeElem = document.querySelector(".sort-type");

const STORAGE_KEY = "todos";

const FILTER = Object.freeze({
  ALL: "all",
  COMPLETED: "completed",
  UNCOMPLETED: "uncompleted",
});

let currentFilter = FILTER.ALL;

const EMPTY_MESSAGE = "تودو یافت نشد";

let todos = [];

const createTodo = () => {
  const inputTitle = inputTodo.value.trim();

  if (!inputTitle) {
    inputTodo.focus();
    return;
  }

  const newTodo = {
    id: crypto.randomUUID(),
    title: inputTitle,
    isComplete: false,
  };

  todos.push(newTodo);
  updateUI();
  hideModal();
  inputTodo.value = "";
};

const createTodoTemplate = (todo) => {
  return `
    <article class="todo ${todo.isComplete ? "complete" : ""}">
      <div class="todo-data">
        <div class="checkbox">
          <span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
              class="size-4"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m4.5 12.75 6 6 9-13.5"
              />
            </svg>
          </span>
        </div>

        <p class="todo-title">${todo.title}</p>
      </div>

      <div class="todo-buttons">
        <button class="delete" data-id="${todo.id}">
          حذف
        </button>

        <button class="complete" data-id="${todo.id}">
          تکمیل
        </button>
      </div>
    </article>
  `;
};

const renderTodos = (todoList) => {
  if (!todoList.length) {
    todoContainer.innerHTML = `<h1 class='empty-message'>${EMPTY_MESSAGE}</h1>`;

    return;
  }
  todoContainer.innerHTML = todoList.map(createTodoTemplate).join("");
};

const removeTodo = (todoId) => {
  todos = todos.filter((todo) => todo.id !== todoId);
  updateUI();
};

const completeTodo = (todoId) => {
  const todo = todos.find((todo) => todo.id === todoId);

  if (todo) {
    todo.isComplete = !todo.isComplete;
  }
  updateUI();
};

const sortTodoHandler = (e) => {
  const sortType = e.target.value;
  const sortTitle = e.target.textContent;

  currentFilter = sortType;

  let filteredTodos = todos;

  switch (sortType) {
    case FILTER.COMPLETED: {
      filteredTodos = todos.filter((todo) => todo.isComplete);
      break;
    }
    case FILTER.UNCOMPLETED: {
      filteredTodos = todos.filter((todo) => !todo.isComplete);
      break;
    }
    default: {
      sortTypeElem.textContent = sortTitle;
    }
  }
  sortTypeElem.textContent = sortTitle;
  renderTodos(filteredTodos);
};

const getFilteredTodos = () => {
  switch (currentFilter) {
    case FILTER.COMPLETED:
      return todos.filter((todo) => todo.isComplete);

    case FILTER.UNCOMPLETED:
      return todos.filter((todo) => !todo.isComplete);

    default:
      return todos;
  }
};

const saveTodos = () =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));

const loadTodos = () => {
  try {
    const storedTodos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    todos = storedTodos ?? [];
    renderTodos(todos);
  } catch {
    todos = [];
  }
};

const updateUI = () => {
  saveTodos();
  const filteredTodos = getFilteredTodos();
  renderTodos(filteredTodos);
};

const showModal = () => modalScreen.classList.remove("hidden");

const hideModal = () => modalScreen.classList.add("hidden");

const keyboardHandler = (e) => {
  if (e.key === "Escape") {
    hideModal();
  }
};

const modalClickHandler = (e) => {
  if (e.target === e.currentTarget) {
    hideModal();
  }
};

const todoClickHandler = (e) => {
  const target = e.target.closest("button");

  if (!target) return;

  const todoId = target.dataset.id;

  switch (true) {
    case target.classList.contains("delete"):
      removeTodo(todoId);
      break;
    case target.classList.contains("complete"):
      completeTodo(todoId);
      break;
  }
};

inputTodo.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    createTodo();
  }
});

function init() {
  loadTodos();
  openModalButton.addEventListener("click", showModal);
  closeModalX.addEventListener("click", hideModal);
  cancelButton.addEventListener("click", hideModal);
  createButton.addEventListener("click", createTodo);
  document.body.addEventListener("keydown", keyboardHandler);
  modalScreen.addEventListener("click", modalClickHandler);
  todoContainer.addEventListener("click", todoClickHandler);
  sortBtns.forEach((sortBtn) =>
    sortBtn.addEventListener("click", sortTodoHandler),
  );
}

document.addEventListener("DOMContentLoaded", init);
