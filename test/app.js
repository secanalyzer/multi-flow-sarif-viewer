function getNameFromHash() {
  return location.hash.slice(1);
}

function getNameFromStorage() {
  return localStorage.getItem("name");
}

function render(name) {
  const greeting = "Hello, " + name;
  document.body.innerHTML = greeting;
}

render(getNameFromHash());
render(getNameFromStorage());
