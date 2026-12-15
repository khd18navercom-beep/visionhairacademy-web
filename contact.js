const pageLink = document.querySelector('link[rel="canonical"]').href;
const phoneNumber = document.querySelector("#call-number").textContent;
const addressField = document.querySelector("#share-address");
const linkFeedback = document.querySelector("#link-feedback");
const numberFeedback = document.querySelector("#number-feedback");

function enableButton(id, action) {
  const button = document.getElementById(id);
  button.hidden = false;
  button.addEventListener("click", action);
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(pageLink);
    linkFeedback.textContent = "링크를 복사했습니다. 카톡이나 문자에 붙여넣을 수 있습니다.";
  } catch {
    addressField.value = pageLink;
    addressField.hidden = false;
    addressField.focus();
    addressField.select();
    linkFeedback.textContent = "아래 주소를 길게 눌러 복사해 주세요.";
  }
}

async function copyNumber() {
  try {
    await navigator.clipboard.writeText(phoneNumber);
    numberFeedback.textContent = "전화번호를 복사했습니다.";
  } catch {
    numberFeedback.textContent = "전화번호를 복사할 수 없습니다. 전화 앱에서 " + phoneNumber + "을 입력해 주세요.";
  }
}

async function share(data, copy) {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await copy();
}

enableButton("share-link", () => share({title: document.title, url: pageLink}, copyLink));
enableButton("copy-link", copyLink);
enableButton("share-number", () => share({text: "비전헤어아카데미 " + phoneNumber}, copyNumber));
enableButton("copy-number", copyNumber);
