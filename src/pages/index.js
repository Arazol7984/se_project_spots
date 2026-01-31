import "./index.css";
import {
  config,
  resetValidation,
  toggleButtonState,
  hideInputError,
  enableValidation,
} from "../scripts/validation.js";
import Api from "../../utils/Api.js";
import { apiConfig } from "../../utils/constants.js";

// Create API instance
const api = new Api(apiConfig);

// DOM elements
const editProfileBtn = document.querySelector(".profile__edit-btn");
const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileCloseBtn = editProfileModal.querySelector(".modal__close-btn");
const editProfileForm = editProfileModal.querySelector(".modal__form");
const editProfileNameInput = editProfileModal.querySelector(
  "#profile-name-input",
);
const editProfileDescriptionInput = editProfileModal.querySelector(
  "#profile-description-input",
);
const editProfileSubmitBtn =
  editProfileForm.querySelector(".modal__submit-btn");

const newPostBtn = document.querySelector(".profile__add-btn");
const newPostModal = document.querySelector("#new-post-modal");
const newPostCloseBtn = newPostModal.querySelector(".modal__close-btn");
const addCardFormElement = newPostModal.querySelector(".modal__form");
const nameInput = newPostModal.querySelector("#caption-description-input");
const linkInput = newPostModal.querySelector("#card-image-input");
const addCardSubmitBtn = addCardFormElement.querySelector(".modal__submit-btn");

const profileNameEl = document.querySelector(".profile__name");
const profileDescriptionEl = document.querySelector(".profile__description");
const profileAvatarEl = document.querySelector(".profile__avatar");

const previewModal = document.querySelector("#preview-modal");
const previewModalCloseBtn = previewModal.querySelector(".modal__close-btn");
const previewImageEl = previewModal.querySelector(".modal__image");
const previewCaptionEl = previewModal.querySelector(".modal__caption");

const deleteCardModal = document.querySelector("#delete-card-modal");
const deleteCardCloseBtn = deleteCardModal.querySelector(".modal__close-btn");
const deleteCardForm = deleteCardModal.querySelector(".modal__form");
const deleteCardCancelBtn = deleteCardModal.querySelector(".modal__cancel-btn");
const deleteCardSubmitBtn = deleteCardModal.querySelector(".modal__delete-btn");

const editAvatarBtn = document.querySelector(".profile__avatar-edit-btn");
const editAvatarModal = document.querySelector("#edit-avatar-modal");
const editAvatarCloseBtn = editAvatarModal.querySelector(".modal__close-btn");
const editAvatarForm = editAvatarModal.querySelector(".modal__form");
const avatarLinkInput = editAvatarModal.querySelector("#avatar-link-input");
const editAvatarSubmitBtn = editAvatarForm.querySelector(".modal__submit-btn");

const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");

const cardsList = document.querySelector(".cards__list");

// Variables for delete functionality
let selectedCard;
let selectedCardId;

// Function to handle the Escape key press
const handleEscape = (evt) => {
  if (evt.key === "Escape") {
    const openedModal = document.querySelector(".modal_is-opened");
    if (openedModal) {
      closeModal(openedModal);
    }
  }
};

const handleModalMousedown = (evt) => {
  if (evt.target === evt.currentTarget) {
    closeModal(evt.currentTarget);
  }
};

function openModal(modal) {
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", handleEscape);
  modal.addEventListener("mousedown", handleModalMousedown);
}

function closeModal(modal) {
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", handleEscape);
  modal.removeEventListener("mousedown", handleModalMousedown);
}

function getCardElement(data) {
  const cardElement = cardTemplate.cloneNode(true);
  const cardTitleEl = cardElement.querySelector(".card__title");
  const cardImageEl = cardElement.querySelector(".card__image");
  const cardLikeBtnEl = cardElement.querySelector(".card__like-btn");

  cardImageEl.src = data.link;
  cardImageEl.alt = data.name;
  cardTitleEl.textContent = data.name;

  // Set initial like state from API
  if (data.isLiked) {
    cardLikeBtnEl.classList.add("card__like-btn_active");
  }

  // Like button handler
  cardLikeBtnEl.addEventListener("click", (evt) => {
    evt.stopPropagation();
    const isLiked = cardLikeBtnEl.classList.contains("card__like-btn_active");
    const likePromise = isLiked
      ? api.unlikeCard(data._id)
      : api.likeCard(data._id);

    likePromise
      .then((updatedCard) => {
        if (updatedCard.isLiked) {
          cardLikeBtnEl.classList.add("card__like-btn_active");
        } else {
          cardLikeBtnEl.classList.remove("card__like-btn_active");
        }
      })
      .catch(console.error);
  });

  // Delete button handler
  const cardDeleteBtnEl = cardElement.querySelector(".card__delete-button");
  if (cardDeleteBtnEl) {
    cardDeleteBtnEl.addEventListener("click", (evt) => {
      evt.preventDefault();
      evt.stopPropagation();
      selectedCard = cardElement;
      selectedCardId = data._id;
      openModal(deleteCardModal);
    });
  }

  // Image click handler for preview
  cardImageEl.addEventListener("click", (evt) => {
    // Don't open preview if clicking on delete button or like button
    if (
      evt.target.closest(".card__delete-button") ||
      evt.target.closest(".card__like-btn")
    ) {
      return;
    }
    previewImageEl.src = data.link;
    previewImageEl.alt = data.name;
    previewCaptionEl.textContent = data.name;
    openModal(previewModal);
  });

  return cardElement;
}

function setLoadingState(button, isLoading, originalText) {
  if (isLoading) {
    button.textContent = originalText;
    button.disabled = true;
  } else {
    button.textContent = originalText;
    button.disabled = false;
  }
}

function handleEditProfileSubmit(evt) {
  evt.preventDefault();
  const originalText = editProfileSubmitBtn.textContent;
  editProfileSubmitBtn.textContent = "Saving...";
  editProfileSubmitBtn.disabled = true;

  api
    .editUserInfo({
      name: editProfileNameInput.value,
      about: editProfileDescriptionInput.value,
    })
    .then((data) => {
      profileNameEl.textContent = data.name;
      profileDescriptionEl.textContent = data.about;
      closeModal(editProfileModal);
    })
    .catch(console.error)
    .finally(() => {
      editProfileSubmitBtn.textContent = originalText;
      editProfileSubmitBtn.disabled = false;
    });
}

function handleAddCardSubmit(evt) {
  evt.preventDefault();
  const originalText = addCardSubmitBtn.textContent;
  addCardSubmitBtn.textContent = "Saving...";
  addCardSubmitBtn.disabled = true;

  api
    .addCard({
      name: nameInput.value,
      link: linkInput.value,
    })
    .then((newCard) => {
      const cardElement = getCardElement(newCard);
      cardsList.prepend(cardElement);

      // Reset the form after successful submission
      addCardFormElement.reset();
      const submitButton = addCardFormElement.querySelector(
        config.submitButtonSelector,
      );
      toggleButtonState(
        [...addCardFormElement.querySelectorAll(config.inputSelector)],
        submitButton,
        config,
      );
      closeModal(newPostModal);
    })
    .catch(console.error)
    .finally(() => {
      addCardSubmitBtn.textContent = originalText;
      addCardSubmitBtn.disabled = false;
    });
}

function handleDeleteCardSubmit(evt) {
  evt.preventDefault();
  const originalText = deleteCardSubmitBtn.textContent;
  deleteCardSubmitBtn.textContent = "Deleting...";
  deleteCardSubmitBtn.disabled = true;

  api
    .removeCard(selectedCardId)
    .then(() => {
      selectedCard.remove();
      closeModal(deleteCardModal);
    })
    .catch(console.error)
    .finally(() => {
      deleteCardSubmitBtn.textContent = originalText;
      deleteCardSubmitBtn.disabled = false;
    });
}

function handleEditAvatarSubmit(evt) {
  evt.preventDefault();
  const originalText = editAvatarSubmitBtn.textContent;
  editAvatarSubmitBtn.textContent = "Saving...";
  editAvatarSubmitBtn.disabled = true;

  api
    .updateAvatar({ avatar: avatarLinkInput.value })
    .then((data) => {
      profileAvatarEl.src = data.avatar;
      closeModal(editAvatarModal);
      editAvatarForm.reset();
    })
    .catch(console.error)
    .finally(() => {
      editAvatarSubmitBtn.textContent = originalText;
      editAvatarSubmitBtn.disabled = false;
    });
}

// Event listeners
editProfileBtn.addEventListener("click", function () {
  editProfileNameInput.value = profileNameEl.textContent;
  editProfileDescriptionInput.value = profileDescriptionEl.textContent;
  resetValidation(editProfileForm, config);
  openModal(editProfileModal);
});

newPostBtn.addEventListener("click", function () {
  addCardFormElement.reset();

  const submitButton = addCardFormElement.querySelector(
    config.submitButtonSelector,
  );
  const inputList = [
    ...addCardFormElement.querySelectorAll(config.inputSelector),
  ];
  toggleButtonState(inputList, submitButton, config);

  openModal(newPostModal);
});

editAvatarBtn.addEventListener("click", function () {
  editAvatarForm.reset();
  resetValidation(editAvatarForm, config);
  openModal(editAvatarModal);
});

editProfileCloseBtn.addEventListener("click", function () {
  closeModal(editProfileModal);
});

newPostCloseBtn.addEventListener("click", function () {
  closeModal(newPostModal);
});

previewModalCloseBtn.addEventListener("click", () => {
  closeModal(previewModal);
});

deleteCardCloseBtn.addEventListener("click", function () {
  closeModal(deleteCardModal);
});

deleteCardCancelBtn.addEventListener("click", function () {
  closeModal(deleteCardModal);
});

editAvatarCloseBtn.addEventListener("click", function () {
  closeModal(editAvatarModal);
});

editProfileForm.addEventListener("submit", handleEditProfileSubmit);
addCardFormElement.addEventListener("submit", handleAddCardSubmit);
deleteCardForm.addEventListener("submit", handleDeleteCardSubmit);
editAvatarForm.addEventListener("submit", handleEditAvatarSubmit);

// Enable form validation
enableValidation(config);

// Load initial data
api
  .getAppInfo()
  .then(([userInfo, cards]) => {
    // Update profile information
    profileNameEl.textContent = userInfo.name;
    profileDescriptionEl.textContent = userInfo.about;

    // Set avatar from API (required for checklist: "profile text and avatar image are loaded from the database")
    if (userInfo.avatar) {
      profileAvatarEl.src = userInfo.avatar;
      profileAvatarEl.onerror = function () {
        // If avatar fails to load, use the default image
        this.src = "images/avatar.jpg";
      };
    } else {
      profileAvatarEl.src = "images/avatar.jpg";
    }

    // Render cards
    cards.forEach((item) => {
      const cardEl = getCardElement(item);
      cardsList.append(cardEl);
    });
  })
  .catch(console.error);
