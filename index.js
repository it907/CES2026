/**
 *
 * Parse JSON Data for ViewChatHistory.html
 *
 */

const finalData = JSON.parse(document.getElementById("json-data").value);
const { sessionList } = finalData;

/**
 *
 * Functions to create ViewChatHistory.html
 *
 */

function init() {
  clearTableBody();
  createSessionTable(sessionList);
  addOnClickToHideChat();
  escapeKeyListener();
}

function createSessionTable(chats) {
  for (const chat of chats) {
    if (sessionIdExists(chat)) continue;
    createRow(chat);
    createTdName(chat);
    createTdType(chat);
    createTdTime(chat);
    createTdExternal(chat);
  }
}

function clearTableBody() {
  const chatStream = document.getElementById("tbody");
  chatStream.innerHTML = "";
}

function sessionIdExists({ sessionId }) {
  return !!document.getElementById(sessionId);
}

function createRow({ sessionId }) {
  const newRow = document.createElement("TR");
  newRow.setAttribute("id", sessionId);
  document.getElementById("tbody").appendChild(newRow);
}

function appendCellToRow(sessionId, newCell) {
  document.getElementById(sessionId).appendChild(newCell);
}

function createTdName({ sessionId, chatName, participant, peer }) {
  const newCell = document.createElement("td");
  newCell.className = "td-name";
  newCell.innerText = createChatName(chatName, participant, peer);
  newCell.addEventListener("click", createChat);

  appendCellToRow(sessionId, newCell);
}

function createTdType({ sessionId, type }) {
  const newCell = document.createElement("td");
  newCell.className = "td-type";
  newCell.innerText = convertType(type);
  appendCellToRow(sessionId, newCell);
}

function createTdTime({ sessionId, displayTime }) {
  const newCell = document.createElement("td");
  newCell.className = "td-time";
  newCell.innerText = displayTime;
  appendCellToRow(sessionId, newCell);
}

function createTdExternal({ sessionId, external }) {
  const newCell = document.createElement("td");
  newCell.className = "td-external";
  newCell.innerText = external ? external : "-";
  appendCellToRow(sessionId, newCell);
}

function getSessionId(element) {
  const chatId = element.parentElement.id;
  return chatId;
}

function createChat() {
  clearMessages();
  // 'this' is the clicked html element for the 'Participant / Group Name '
  const chatId = getSessionId(this);
  const chatObj = findSessionId(chatId);
  disableTableScroll();
  createSessionHeader(chatObj);
  generateSingleSession(chatObj.sessionMessages);
  updateModalStyle();
}

function addOnClickToHideChat() {
  const closeBtn = document.getElementById("close-chat");
  closeBtn.addEventListener("click", hideChatModal);
}

function hideChatModal() {
  clearMessages();
  const sessionContainer = document.getElementById("session-container");
  sessionContainer.style.display = "none";
  reenableTableScroll();
}

function updateModalStyle() {
  const sessionContainer = document.getElementById("session-container");
  sessionContainer.style.display = "flex";
  sessionContainer.style.flexDirection = "column";
}

function disableTableScroll() {
  const tableElement = document.getElementsByTagName("table")[0];
  tableElement.style.position = "fixed";
}

function reenableTableScroll() {
  const tableElement = document.getElementsByTagName("table")[0];
  tableElement.style.position = "";
}

function clearMessages() {
  const chatStream = document.getElementById("chat-stream-container");
  chatStream.innerHTML = "";
}

function escapeKeyListener() {
  window.document.addEventListener("keyup", function (event) {
    if (event.key === "Escape") {
      hideChatModal();
    }
  });
}

function createChatName(chatName, participant, peer) {
  return chatName ? chatName : `${participant} & ${peer}`;
}

function convertType(type) {
  const chatTypes = {
    "-1": "Deleted",
    1: "1:1",
    2: "Channel",
    3: "Group Chat",
    8: "Meeting Chat",
  };
  return chatTypes[type];
}

/**
 *
 * Functions for single sessions
 *
 */

const sanitizeHTML = function (str) {
  const temp = document.createElement("div");
  temp.textContent = str;
  return temp.innerHTML;
};

function findSessionId(chatId) {
  return sessionList.find((chat) => chat.sessionId === chatId);
}

function createSessionHeader(chatObj) {
  document.getElementById("chat-name-header").innerText =
    updateSessionHeader(chatObj);
}

function updateSessionHeader({ chatName, participant, peer }) {
  let headerText;
  // if chatName is null, concat participant and peer for header
  if (chatName == null) {
    headerText = `${participant} & ${peer}`;
  } else {
    headerText = chatName;
  }
  return headerText;
}

function createDateHeader(date) {
  const dateHeader = document.createElement("h6");
  dateHeader.innerHTML = `<h6 class="date-header"><span class="date-header-span">${date} (UTC)</span></h6>`;
  return dateHeader;
}

function createMsgInfo(
  sender,
  senderDisplayName,
  time,
  edited,
  internal,
  pmcGuest,
  botMessage,
  date,
  updateDate,
  updateTime,
  userDeleted,
  userDeactivated
) {
  const editNote = edited
    ? ` (Edited ${updateTime}${date !== updateDate ? `, ${updateDate}` : ""})`
    : "";
  const messageInfoDiv = document.createElement("div");
  messageInfoDiv.className = "message-info";
  let externalFlag = !internal;
  let guestFlag = pmcGuest;

  let innerHtml;
  // Use senderDisplayName if user is deleted or deactivated, otherwise use sender
  const displayName = (userDeleted || userDeactivated) ? senderDisplayName : sender;

  if (botMessage) {
    innerHtml = `<span class="sender">${botMessage.name}</span>&nbsp;<span class="badge-box">APP</span>&nbsp;${time}${editNote}`;
  } else {
    // Build badges array to allow multiple badges
    const badges = [];
    
    if (userDeleted) {
      badges.push('<span class="badge-box">DELETED</span>');
    }
    if (userDeactivated) {
      badges.push('<span class="badge-box">DEACTIVATED</span>');
    }
    if (externalFlag && !guestFlag && !userDeleted && !userDeactivated) {
      badges.push('<span class="badge-box">EXTERNAL</span>');
    }
    if ((guestFlag || (guestFlag && externalFlag)) && !userDeleted && !userDeactivated) {
      badges.push('<span class="badge-box">GUEST</span>');
    }
    
    // Create badges string or empty span if no badges
    const badgesHtml = badges.length > 0 ? badges.join('&nbsp;') : '<span></span>';
    
    innerHtml = `<span class="sender">${sanitizeHTML(
      displayName
    )}</span>&nbsp;${badgesHtml}&nbsp;${time}${editNote}`;
  }

  messageInfoDiv.innerHTML = innerHtml;
  return messageInfoDiv;
}

function createMsgContainer() {
  const msgContainer = document.createElement("div");
  msgContainer.className = "message-container";
  return msgContainer;
}

function createEmojiContainer(emojiReactions) {
  const emojiContainer = document.createElement("div");
  emojiContainer.className = "emoji-set-container";
  if (emojiReactions) {
    const emojiKeys = Object.keys(emojiReactions);
    emojiKeys.forEach((emoji) => {
      const currentEmoji = document.createElement("span");
      currentEmoji.className = "single-emoji-container";
      const tooltipSpan = document.createElement("span");
      tooltipSpan.className = "tooltip-text";
      const btnElement = document.createElement("button");
      btnElement.className = "emoji-btn";
      const reducedReactions = emojiReactions[emoji].reduce((prev, cur) => {
        if (prev !== "") {
          prev += "\r\n";
        }
        return prev + cur;
      }, "");
      btnElement.title = reducedReactions;
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "emoji-text";
      emojiSpan.innerText = emoji;
      const countSpan = document.createElement("span");
      countSpan.className = "emoji-count";
      countSpan.innerHTML = "&nbsp;" + emojiReactions[emoji].length;
      emojiSpan.appendChild(countSpan);
      btnElement.appendChild(emojiSpan);
      currentEmoji.appendChild(tooltipSpan);
      currentEmoji.appendChild(btnElement);
      emojiContainer.appendChild(currentEmoji);
    });
  }
  return emojiContainer;
}

function createTextMsg(msg, parent, edited, restricted, cmkUnavailable) {
  if (msg === null && !restricted && !cmkUnavailable) {
    return;
  }
  const msgContent = document.createElement("div");
  msgContent.className = "message-content";
  const parentMsg = document.createElement("div");
  parentMsg.className = "message-info";
  if (parent) {
    parentMsg.innerHTML = `<div class="preview-message">Reply to ${sanitizeHTML(
      parent.sender
    )}, ${parent.date}, ${parent.time}</span>:<br/></div>`;
    const parentMsgPreview = document.createElement("p");
    parentMsgPreview.className = "parent-msg-text";
    parentMsgPreview.innerText = parent.msg ? parent.msg : parent.attachmentMsg;
    if (parent.cmkUnavailable) {
      parentMsgPreview.style.color = "#44010D";
    }
    const replyMsgHr = document.createElement("hr");
    replyMsgHr.className = "reply-hr";
    parentMsg.appendChild(parentMsgPreview);
    parentMsg.appendChild(replyMsgHr);
    msgContent.appendChild(parentMsg);
  }

  const primaryMsg = document.createElement("p");
  primaryMsg.className = "reply-msg-text";
  if (parent) {
    parentMsg.appendChild(primaryMsg);
  } else {
    msgContent.appendChild(primaryMsg);
  }
  primaryMsg.innerText = msg;
  if (cmkUnavailable) {
    primaryMsg.style.background = "#FFF2F5";
    msgContent.style.background = "#FFF2F5";
    msgContent.style.color = "#44010D";
  }
  if (edited) {
    msgContent.style.textDecoration = "line-through";
  }
  return msgContent;
}

function createDeleteNote(info) {
  const deletedInfoDiv = document.createElement("div");
  deletedInfoDiv.className = "deleted-msg";
  deletedInfoDiv.innerHTML = info;
  return deletedInfoDiv;
}

function handleCreateHeader(head, headerEl) {
  const { text, style, extracted_messages } = head;

  const headerTitle = document.createElement("div");
  headerTitle.className = "bot-block-title";

  let source = text;

  if (extracted_messages) {
    source = handleMarkdownSupport(source, text);
  } else {
    if (style) {
      const { color, bold, italic } = style;

      color ? (headerTitle.style.color = color) : "";
      bold ? (headerTitle.style.fontWeight = "bold") : "";
      italic ? (headerTitle.style.fontStyle = "italic") : "";
    }
  }

  headerTitle.innerHTML = source;

  headerEl.appendChild(headerTitle);
}

function handleCreateSubheader(sub_head, headerEl) {
  const { text, style, extracted_messages } = sub_head;
  let source = text;

  const subHeadDiv = document.createElement("div");
  subHeadDiv.className = "bot-block-subhead";

  const subHeadText = document.createElement("div");
  subHeadText.className = "bot-block-subhead-text";

  if (extracted_messages) {
    source = handleMarkdownSupport(source, text);
  } else {
    if (style) {
      const { color, bold, italic } = style;

      color ? (subHeadText.style.color = color) : "";
      bold ? (subHeadText.style.fontWeight = "bold") : "";
      italic ? (subHeadText.style.fontStyle = "italic") : "";
    }
  }

  subHeadText.innerHTML = source;

  subHeadDiv.appendChild(subHeadText);

  headerEl.appendChild(subHeadDiv);
}

function createBotBlockMessage(content) {
  const { head, body, settings } = content;

  const botBlockContainer = document.createElement("div");
  botBlockContainer.className = "bot-block-container";

  const headerEl = document.createElement("div");
  headerEl.className = "bot-block-header";
  botBlockContainer.appendChild(headerEl);

  const subHeadEl = document.createElement("div");
  subHeadEl.className = "bot-block-subheader";
  botBlockContainer.appendChild(subHeadEl);

  const bodyEl = document.createElement("div");
  bodyEl.className = "bot-block-body";
  botBlockContainer.appendChild(bodyEl);

  if (head && head.text) {
    const { sub_head } = head;

    handleCreateHeader(head, headerEl);

    if (sub_head) {
      handleCreateSubheader(sub_head, headerEl);
    }
  }

  if (body) {
    body.forEach((component) => {
      const { type, footer, footer_icon, ts, sidebar_color } = component;

      const sectionContainer = document.createElement("div");
      sectionContainer.className = "bot-block-section-container";

      const sectionSidebar = createBotSectionSidebar(
        component,
        sidebar_color ? sidebar_color : settings.default_sidebar_color
      );
      sectionContainer.appendChild(sectionSidebar);

      bodyEl.appendChild(sectionContainer);
      const sectionContent = document.createElement("div");
      sectionContent.className = "bot-block-section-content";
      sectionContainer.appendChild(sectionContent);

      switch (type) {
        case "section": {
          const { sections } = component;

          if (sections) {
            sections.forEach((typeObj) => {
              handleCreateBotSectionElements(typeObj, sectionContent);
            });
            if (footer) {
              handleCreateFooter(footer, footer_icon, ts, sectionContent);
            }
          }
        }
        default: {
          handleCreateBotSectionElements(component, sectionContent);
        }
      }
    });
  }
  return botBlockContainer;
}

function handleCreateBotSectionElements(component, sectionContent) {
  const { type } = component;

  const sectionEl = document.createElement("div");
  sectionEl.className = "bot-block-section-item";

  handleSwitchCases(component, type, sectionContent, sectionEl);
}

function handleSwitchCases(component, type, sectionContent, sectionEl) {
  switch (type) {
    case "message": {
      sectionContent.appendChild(createBotBlockSectionMsg(component));
      break;
    }
    case "actions": {
      let btnsContainer = document.createElement("div");
      btnsContainer.className = "btns-container";

      let actionButtons = createBotBlockSectionBtns(component);

      actionButtons.forEach((button) => {
        btnsContainer.appendChild(button);
      });

      sectionEl.appendChild(btnsContainer);
      sectionContent.appendChild(sectionEl);
      break;
    }
    case "select": {
      sectionContent.appendChild(createBotBlockSectionDropdowns(component));
      break;
    }
    case "fields": {
      const fieldsListContainer = document.createElement("div");
      fieldsListContainer.className = "fields-list-container";
      let fields = createBotBlockSectionFields(component);

      fields.forEach((fieldItem) => {
        fieldsListContainer.appendChild(fieldItem);
      });

      sectionEl.appendChild(fieldsListContainer);

      sectionContent.appendChild(sectionEl);

      break;
    }
    case "attachments": {
      let attachment = createBotBlockSectionAttachment(component);

      sectionContent.appendChild(attachment);
      break;
    }
    case "timepicker": {
      let timePicker = createBotBlockSectionTimePicker(component);

      sectionContent.appendChild(timePicker);
      break;
    }
    case "datepicker": {
      let datePicker = createBotBlockSectionDatePicker(component);

      sectionContent.appendChild(datePicker);
      break;
    }
    case "radio_buttons": {
      let radioButtons = createBotBlockSectionRadioButtons(component);

      sectionEl.appendChild(radioButtons);

      sectionContent.appendChild(sectionEl);
      break;
    }
    case "divider": {
      let divider = createBotBlockSectionDivider(component);

      sectionEl.appendChild(divider);

      sectionContent.appendChild(sectionEl);
      break;
    }
    case "file": {
      let file = createBotBlockSectionFile(component);

      sectionEl.appendChild(file);

      sectionContent.appendChild(sectionEl);

      break;
    }
    default: {
      break;
    }
  }
}

function handleCreateFooter(footer, footer_icon, ts, sectionContent) {
  const sectionEl = document.createElement("div");
  sectionEl.className = "bot-block-section-item";

  const footerContainer = document.createElement("div");
  footerContainer.className = "footer-container";

  const footerSpanIcon = document.createElement("span");

  const footerIcon = document.createElement("img");
  footerIcon.className = "footer-icon";
  footerIcon.src = footer_icon;

  footerSpanIcon.appendChild(footerIcon);

  const footerSpanText = document.createElement("span");
  footerSpanText.className = "footer-text";
  footerSpanText.innerText = footer;

  footerContainer.appendChild(footerSpanIcon);
  footerContainer.appendChild(footerSpanText);

  sectionEl.appendChild(footerContainer);
  sectionContent.appendChild(sectionEl);

  if (ts) {
    const dateUTC = new Date(ts).toUTCString();

    let formattedDate = dateUTC.slice(0, -3);

    const tsSpan = document.createElement("span");
    tsSpan.className = "footer-timestamp";

    tsSpan.innerText = formattedDate;

    footerContainer.appendChild(tsSpan);
  }
}

function createBotBlockSectionFile(section) {
  const { description, icon_url, title } = section;

  let fileContainer = document.createElement("div");
  fileContainer.className = "bot-file-container";

  let iconSpan = document.createElement("span");
  iconSpan.className = "file-icon-span";

  let icon = document.createElement("img");
  icon.className = "bot-file-icon";

  icon.src = icon_url;

  iconSpan.appendChild(icon);

  fileContainer.appendChild(iconSpan);

  let fileDetailsSpan = document.createElement("span");
  fileDetailsSpan.className = "file-details-span";

  let fileDetailsTitle = document.createElement("div");
  fileDetailsTitle.className = "bot-file-details-title";

  if (title) {
    const { text, file_url } = title;

    fileDetailsTitle.innerText = text;
    fileDetailsTitle.title = file_url;

    fileDetailsSpan.appendChild(fileDetailsTitle);
  }

  let fileDetailsDescription = document.createElement("div");
  fileDetailsDescription.className = "bot-file-details-desc";

  if (description) {
    const { text } = description;

    fileDetailsDescription.innerText = text;

    fileDetailsSpan.appendChild(fileDetailsDescription);
  }

  fileContainer.appendChild(fileDetailsSpan);

  return fileContainer;
}

function createBotBlockSectionDivider(section) {
  const { style } = section;

  let dividerContainer = document.createElement("div");
  dividerContainer.className = "divider-container";

  let divider = document.createElement("hr");
  divider.className = "divider-el";

  if (style) {
    const { color, bold, dotted } = style;

    divider.style.color = color;
    bold ? (divider.style.fontWeight = "bold") : "";
    dotted ? (divider.style.border = "1px dashed") : "";
  }

  dividerContainer.appendChild(divider);

  return dividerContainer;
}

function createBotBlockSectionRadioButtons(section) {
  const { initial_option, options } = section;

  let radioContainer = document.createElement("div");
  radioContainer.className = "radio-container";

  options.forEach((radioItem) => {
    const { text, value } = radioItem;

    const radioDiv = document.createElement("div");
    radioDiv.className = "radio-el-div";

    let radioEl = document.createElement("input");

    radioEl.type = "radio";
    radioEl.className = "radio-item";
    radioEl.value = value;
    radioEl.innerText = text;
    radioEl.disabled = true;

    if (value === initial_option.value) {
      radioEl.checked = true;
    }

    radioDiv.appendChild(radioEl);

    let radioLabel = document.createElement("label");
    radioLabel.className = "radio-label";

    radioLabel.innerText = text;

    radioDiv.appendChild(radioLabel);

    radioContainer.appendChild(radioDiv);
  });

  return radioContainer;
}

function createBotBlockSectionDatePicker(section) {
  const { initial_date } = section;

  let formatDateStr = initial_date.replaceAll("/", "-");

  const datePickerContainer = document.createElement("div");
  datePickerContainer.className = "date-picker-container";

  const datePicker = document.createElement("input");

  datePicker.className = "date-picker";
  datePicker.type = "date";
  datePicker.value = formatDateStr;
  datePicker.disabled = true;

  datePickerContainer.appendChild(datePicker);

  return datePickerContainer;
}

function createBotBlockSectionTimePicker(section) {
  const { initial_time } = section;

  const timePickerContainer = document.createElement("div");
  timePickerContainer.className = "time-picker-container";

  const timePicker = document.createElement("input");
  timePicker.className = "time-picker";
  timePicker.type = "time";
  timePicker.value = initial_time;
  timePicker.disabled = true;

  timePickerContainer.appendChild(timePicker);

  return timePickerContainer;
}

function createBotBlockSectionAttachment(section) {
  const { resource_url, img_url, information, ext } = section;

  const sectionEl = document.createElement("div");
  sectionEl.className = "bot-block-section-item";

  const attachmentContainer = document.createElement("div");
  attachmentContainer.className = "attachment-container";

  if (img_url) {
    const imageContainer = document.createElement("div");
    imageContainer.className = "image-container";

    const image = document.createElement("img");
    image.className = "image";

    image.src = img_url;

    imageContainer.appendChild(image);

    attachmentContainer.appendChild(imageContainer);
  }

  if (resource_url) {
    const { description, title } = information;

    const resourceTitle = title.text;
    const resourceDescription = description.text;

    const resourceContainer = document.createElement("div");
    resourceContainer.className = "resource-container";
    resourceContainer.title = resource_url;

    let iconElement = createIconElement(ext, "bot-app-attachment");

    resourceContainer.appendChild(iconElement);

    const titleDiv = document.createElement("div");
    titleDiv.className = "resource-title";
    titleDiv.innerText = resourceTitle;

    const descriptionDiv = document.createElement("div");
    descriptionDiv.className = "resource-description";
    descriptionDiv.innerText = resourceDescription;

    resourceContainer.appendChild(titleDiv);
    resourceContainer.appendChild(descriptionDiv);

    attachmentContainer.appendChild(resourceContainer);

    sectionEl.appendChild(attachmentContainer);
  }

  return sectionEl;
}

function createBotSectionSidebar(section, defaultColor) {
  const sectionSidebar = document.createElement("div");
  sectionSidebar.className = "bot-section-side-wrapper";
  const sidebarEl = document.createElement("div");
  sidebarEl.className = "bot-section-sidebar";
  sidebarEl.style.backgroundColor = defaultColor;
  if (section.sidebar_color) {
    sidebarEl.style.backgroundColor = section.sidebar_color;
  }
  sectionSidebar.appendChild(sidebarEl);
  return sectionSidebar;
}

function handleMarkdownSupport(source, text) {
  const imgRegx = /<img:(.*?)>/g;
  const boldRegx = /\*(.*?)\*/g;
  const italicRegx = /_(.*?)_/g;
  const strikeRegx = /~(.*?)~/g;
  const monoRegx = /`(.*?)`/g;
  const blockRegx = /^>/;
  const linkRegx = /<https:\/\/(.*?)>/g;
  const chatLinkRegx = /<#(.*?)\|(.*?)>/g;
  const mentionRegx = /<!(.*?)\|(.*?)>/g;

  source = text.replace(imgRegx, (match, p1) => {
    const [url, alt] = p1.split("|");

    if (alt) {
      return match.replace(
        `:${p1}`,
        ` src="${url}" alt="${alt}" style="margin-left: 4px; margin-right: 4px;"`
      );
    } else {
      return match.replace(
        `:${p1}`,
        ` src="${url}" style="margin-left: 4px; margin-right: 4px;"`
      );
    }
  });

  source = source.replace(boldRegx, (match, p1) => {
    return match.replace(
      `*${p1}*`,
      `<span style='font-weight: bold;'>${p1}</span>`
    );
  });

  if (!source.includes("img")) {
    source = source.replace(italicRegx, (match, p1) => {
      return match.replace(
        `_${p1}_`,
        `<span style='font-style: italic'>${p1}</span>`
      );
    });
  }
  source = source.replace(strikeRegx, (match, p1) => {
    return match.replace(
      `~${p1}~`,
      `<span style='text-decoration: line-through'>${p1}</span>`
    );
  });
  source = source.replace(monoRegx, (match, p1) => {
    return match.replace(
      `\`${p1}\``,
      `<span style='font-family: monospace'>${p1}</span>`
    );
  });
  source = source.replace(linkRegx, (match, p1) => {
    if (p1.includes("|")) {
      let urlAndDocName = p1.split("|");
      return match.replace(
        `<https://${p1}>`,
        `<span style='color: #0E72ED' title=https://${p1}>${urlAndDocName[1]}</span>`
      );
    }
    return match.replace(
      `<https://${p1}>`,
      `<span style='color: #0E72ED' title=https://${p1}>https://${p1}</span>`
    );
  });
  source = source.replace(
    "<!all>",
    "<span style='background-color: #0E72ED; color: #fff'>@all</span>"
  );
  source = source.replace(mentionRegx, (match, p1, p2) => {
    return match.replace(
      `${match}`,
      `<span style='background-color: #0E72ED; color: #fff'>@${p2}</span>`
    );
  });
  source = source.replace(chatLinkRegx, (match, p1, p2) => {
    return match.replace(
      `${match}`,
      `<span style='background-color: #0E72ED; color: #fff'>@${p2}</span>`
    );
  });
  if (blockRegx.test(text)) {
    source = source.replace(
      `${text}`,
      `<span style='font-style: italic; margin-left: 38px'>${text.slice(
        1
      )}</span>`
    );
  }

  return sanitizeMarkdownHTML(source);
}

function sanitizeMarkdownHTML(input) {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = input;

  const elements = tempDiv.getElementsByTagName("*");
  for (let i = elements.length - 1; i >= 0; i--) {
    cleanElement(elements[i]);
  }

  return tempDiv.innerHTML;
}

function cleanElement(element) {
  const allowedTags = ["img", "span"];
  const allowedAttributes = ["src", "style"];

  if (!allowedTags.includes(element.tagName.toLowerCase())) {
    // Replace disallowed tag with plain text
    const textNode = document.createTextNode(element.outerHTML);
    element.parentNode.replaceChild(textNode, element);
    return;
  }

  // Remove disallowed attributes
  const attributes = element.attributes;
  for (let i = attributes.length - 1; i >= 0; i--) {
    const attrName = attributes[i].name;
    if (!allowedAttributes.includes(attrName)) {
      element.removeAttribute(attrName);
    }
  }
}

function createBotBlockSectionMsg(section) {
  const { text, style, is_markdown_support, link } = section;
  const sectionEl = document.createElement("div");
  sectionEl.className = "bot-block-section-item";
  const msgEl = document.createElement("div");
  msgEl.className = "bot-section-message";

  let source = text;

  if (is_markdown_support) {
    source = handleMarkdownSupport(source, text);
  } else {
    if (style && style.bold) {
      msgEl.style.fontWeight = "bold";
    }
    if (style && style.color) {
      msgEl.style.color = style.color;
    }
    if (link) {
      msgEl.style.color = "#1890ff";
      msgEl.title = link;
    }
  }

  msgEl.innerHTML = source;

  sectionEl.appendChild(msgEl);
  return sectionEl;
}

function createBotBlockSectionFields(section) {
  const { items } = section;

  let fieldItems = [];

  items.forEach((field) => {
    let { key, value, editable, link } = field;

    const fieldItem = document.createElement("div");
    const fieldItemKey = document.createElement("div");
    const fieldItemValue = document.createElement("div");

    fieldItem.className = "field-item";
    fieldItemKey.className = "field-item-key";
    fieldItemKey.innerText = key;
    fieldItemValue.className = "field-item-value";

    let source = value;

    if (link || editable) {
      link
        ? (value = `<a class="field-item-link" href=${link} title=${link} style="color: #1890ff;">${value}</a>`)
        : "";

      editable
        ? (fieldItemValue.innerHTML = `${value} <i aria-label="icon: edit" 
            tabindex="-1" 
            class="anticon anticon-edit">
                <svg viewBox="64 64 896 896" 
                focusable="false" class="" 
                data-icon="edit" width="1em" 
                height="1em" 
                fill="currentColor" 
                aria-hidden="true">
                    <path 
                    d="M257.7 752c2 0 4-.2 6-.5L431.9 722c2-.4 3.9-1.3 5.3-2.8l423.9-423.9a9.96 9.96 0 0 0 0-14.1L694.9 114.9c-1.9-1.9-4.4-2.9-7.1-2.9s-5.2 1-7.1 2.9L256.8 538.8c-1.5 1.5-2.4 3.3-2.8 5.3l-29.5 168.2a33.5 33.5 0 0 0 9.4 29.8c6.6 6.4 14.9 9.9 23.8 9.9zm67.4-174.4L687.8 215l73.3 73.3-362.7 362.6-88.9 15.7 15.6-89zM880 836H144c-17.7 0-32 14.3-32 32v36c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-36c0-17.7-14.3-32-32-32z">
                        </path>
                        </svg>
                        </i> `)
        : (fieldItemValue.innerHTML = value);
    } else {
      source = handleMarkdownSupport(source, value);
      fieldItemValue.innerHTML = source;
    }

    fieldItem.appendChild(fieldItemKey);
    fieldItem.appendChild(fieldItemValue);

    fieldItems.push(fieldItem);
  });
  return fieldItems;
}

function createBotBlockSectionBtns(section) {
  const { items } = section;

  let buttons = [];

  items.forEach((button) => {
    const actionButton = document.createElement("button");
    actionButton.className = "bot-action-btn";

    const textSpan = document.createElement("span");
    textSpan.innerHTML = button.text;

    actionButton.style = button.style;
    actionButton.disabled = true;

    actionButton.appendChild(textSpan);

    buttons.push(actionButton);
  });

  return buttons;
}

function createBotBlockSectionDropdowns(section) {
  const { select_items, selected_item, text } = section;

  const sectionEl = document.createElement("div");
  sectionEl.className = "bot-block-section-item";

  const labelElDiv = document.createElement("div");
  const label = document.createElement("label");

  label.htmlFor = "select-dropdown";
  label.innerText = text;
  label.className = "select-dropdown-label";

  labelElDiv.appendChild(label);
  sectionEl.appendChild(labelElDiv);

  const selectDiv = document.createElement("div");
  const selectEl = document.createElement("select");

  selectEl.id = "select-dropdown";
  selectEl.style = "width: 100%; height: 5%; padding: 5px;";

  selectDiv.appendChild(selectEl);

  select_items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.value;
    option.innerHTML = item.text;
    option.disabled = true;

    if (selected_item.value === item.value) {
      option.selected = true;
    }

    selectEl.appendChild(option);
  });

  sectionEl.appendChild(selectDiv);

  return sectionEl;
}

function createImgElement(image) {
  const imagePath = `./assets/files/${replaceSpaces(image.localFileName)}`;
  const imgWrapper = document.createElement("a");
  imgWrapper.href = imagePath;
  imgWrapper.target = "_blank";
  imgWrapper.className = "single-image";
  const imgEl = document.createElement("div");
  imgEl.style.backgroundImage = `url(${imagePath})`;
  imgEl.className = "single-image";
  imgWrapper.appendChild(imgEl);
  return imgWrapper;
}

function createIconElement(file, calledFrom) {
  let icon;
  if (file && !file.fileId && calledFrom === "file-container") {
    icon = "restricted.svg";
  } else {
    let extName;
    calledFrom === "file-container"
      ? (extName = file.extName)
      : (extName = file);

    switch (extName) {
      default:
        icon = "generic.svg";
        break;
      case "3gp":
      case "asf":
      case "avi":
      case "mp4":
      case "mpe":
      case "mpeg":
      case "mpe":
      case "wmv":
      case "rm":
      case "rmvb":
      case "m4u":
      case "m4v":
      case "mpg":
      case "mpg4":
      case "mov":
        icon = "video.svg";
        break;
      case "m3u":
      case "m4a":
      case "m4b":
      case "m4p":
      case "mp2":
      case "mp3":
      case "mpga":
      case "ogg":
      case "opus":
      case "wav":
      case "wma":
        icon = "audio.svg";
        break;
      case "c":
      case "cpp":
      case "h":
      case "java":
      case "js":
      case "log":
      case "php":
      case "prop":
      case "py":
      case "xml":
      case "conf":
      case "phps":
      case "go":
      case "rs":
      case "cs":
      case "resx":
      case "rc":
        icon = "code.svg";
        break;
      case "doc":
      case "docx":
      case "rtf":
      case "wps":
        icon = "docx.svg";
        break;
      case "keynote":
      case "pps":
      case "ppt":
      case "pptx":
        icon = "pptx.svg";
        break;
      case "numbers":
      case "xls":
      case "xlsx":
        icon = "xlsx.svg";
        break;
      case "gtar":
      case "jar":
      case "rar":
      case "tar":
      case "tgz":
      case "z":
      case "zip":
      case "7z":
      case "gz":
        icon = "zip.svg";
        break;
      case "pages":
      case "txt":
        icon = "generic.svg";
        break;
      case "pdf":
        icon = "pdf.svg";
        break;
      case "sketch":
        icon = "sketch.svg";
        break;
      case "bmp":
      case "jpe":
      case "jpg":
      case "png":
      case "tif":
      case "gif":
      case "jpeg":
        icon = "image.svg";
        break;
      case "html":
        icon = "html.svg";
        break;
    }
  }
  const iconElement = document.createElement("object");
  iconElement.className = "icon";
  iconElement.data = `./assets/icons/${icon}`;
  return iconElement;
}

function createFileContainer(file) {
  const fileWrapper = document.createElement("a");
  fileWrapper.href = `./assets/files/${file.localFileName}`;
  fileWrapper.target = "_blank";
  fileWrapper.className = "single-file";
  const fileContainer = document.createElement("div");
  fileContainer.className = "file-container";
  fileContainer.appendChild(createIconElement(file, "file-container"));
  fileContainer.appendChild(displayFileDetails(file));
  fileWrapper.appendChild(fileContainer);
  if (
    !file.fileId ||
    (file.downloadStatus && file.downloadStatus.status !== "0")
  ) {
    fileWrapper.style.pointerEvents = "none";
  }
  return fileWrapper;
}

function createGiphyContainer(giphy) {
  const giphyContainer = document.createElement("div");
  giphyContainer.className = "giphy-container";
  const giphyIcon = document.createElement("div");
  giphyIcon.className = "giphy-icon";
  giphyIcon.appendChild(createIconElement(giphy, "file-container"));
  giphyContainer.appendChild(giphyIcon);
  giphyContainer.appendChild(displayGiphyDetails(giphy));
  return giphyContainer;
}

function displayFileDetails(file) {
  const fileDetails = document.createElement("div");
  fileDetails.className = "file-details";
  const downloadSuccess =
    file.downloadStatus && file.downloadStatus.status === "0";
  if (!file.fileId) {
    const restrictedNote = document.createElement("text");
    restrictedNote.className = "restricted-note";
    restrictedNote.innerText = "Access to file restricted for your account";
    fileDetails.append(restrictedNote);
  } else {
    const fileName = document.createElement("text");
    fileName.className = downloadSuccess ? "file-name" : "file-disabled";
    fileName.innerText = file.fileName;
    const fileSize = document.createElement("text");
    fileSize.className = "file-size";
    fileSize.innerText = formatBytes(file.fileSize);
    const breakTag = document.createElement("br");
    fileDetails.appendChild(fileName);
    fileDetails.appendChild(breakTag);
    fileDetails.appendChild(fileSize);
  }
  return fileDetails;
}

function createGiphyPreview(giphy, alt) {
  let altLink;
  if (alt) {
    altLink = `https://media.giphy.com/media/${alt}/giphy.gif`;
  }
  const imgWrapper = document.createElement("a");
  imgWrapper.href = giphy.giphyUrls ? giphy.giphyUrls.original : altLink;
  imgWrapper.target = "_blank";
  imgWrapper.className = "single-image";
  const imgEl = document.createElement("div");
  imgEl.style.backgroundImage = `url(${
    alt ? altLink : giphy.giphyUrls.preview
  })`;
  imgEl.className = "single-image";
  imgWrapper.appendChild(imgEl);
  return imgWrapper;
}

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ` ${sizes[i]}`;
}

function buildSingleMsg(msgObj) {
  const {
    sender,
    senderDisplayName,
    date,
    time,
    msg,
    msgType,
    parentMsg,
    updateDate,
    updateTime,
    fileDetails,
    deletedByAdmin,
    internal,
    giphyImage,
    encrypted,
    emojis,
    restricted,
    cmkUnavailable,
    pmcGuest,
    botMessage,
    attachmentMsg,
    userDeleted,
    userDeactivated,
  } = msgObj;
  let edited = false;

  if (msgType && msgType === 1) {
    edited = true;
  }
  const singleMsgContainer = createMsgContainer();
  const msgInfo = createMsgInfo(
    sender,
    senderDisplayName,
    time,
    edited,
    internal,
    pmcGuest,
    botMessage,
    date,
    updateDate,
    updateTime,
    userDeleted,
    userDeactivated
  );
  singleMsgContainer.appendChild(msgInfo);
  if (
    ((msg !== null || attachmentMsg !== null) && !botMessage) ||
    (botMessage && renderGenericBotMessage(botMessage))
  ) {
    let msgContent;

    if (botMessage) {
      let genericAppMsg = `${botMessage.name} app sent a message.`;
      msgContent = createTextMsg(
        genericAppMsg,
        parentMsg,
        edited,
        restricted,
        cmkUnavailable
      );
    } else if (attachmentMsg) {
      msgContent = createTextMsg(
        attachmentMsg,
        parentMsg,
        edited,
        restricted,
        cmkUnavailable
      );
    } else {
      msgContent = createTextMsg(
        msg,
        parentMsg,
        edited,
        restricted,
        cmkUnavailable
      );
    }
    singleMsgContainer.appendChild(msgContent);
  } else if (msg === null && encrypted) {
    const msgContent = createTextMsg("[This is an encrypted message]", edited);
    singleMsgContainer.appendChild(msgContent);
  }
  if ((fileDetails && fileDetails.length > 0) || giphyImage) {
    if (giphyImage && !fileDetails) {
      const giphyElement = createGiphyPreview(
        {},
        msgObj.fileIds[0].split("GIPHY_")[1]
      );
      singleMsgContainer.appendChild(giphyElement);
    } else {
      for (let i = 0; i < fileDetails.length; i += 1) {
        const downloadSuccess =
          fileDetails[i].downloadStatus &&
          fileDetails[i].downloadStatus.status === "0";
        if (
          fileDetails[i].imageFile === true &&
          downloadSuccess &&
          !cmkUnavailable
        ) {
          const imageElement = createImgElement(fileDetails[i]);
          singleMsgContainer.appendChild(imageElement);
        } else if (giphyImage) {
          if (!fileDetails[i].giphyUrls && msgObj.fileIds) {
            const giphyElement = createGiphyPreview(
              fileDetails[i],
              msgObj.fileIds[0].split("GIPHY_")[1]
            );
            singleMsgContainer.appendChild(giphyElement);
          } else {
            const giphyElement = createGiphyPreview(fileDetails[i]);
            singleMsgContainer.appendChild(giphyElement);
          }
        } else if (fileDetails[i].giphyUrls) {
          const giphyElement = createGiphyPreview(fileDetails[i]);
          singleMsgContainer.appendChild(giphyElement);
        } else if (!cmkUnavailable) {
          const fileElement = createFileContainer(fileDetails[i]);
          singleMsgContainer.appendChild(fileElement);
        }
        if (!downloadSuccess && fileDetails[i].downloadStatus) {
          const fileWarning = createDeleteNote(
            fileDetails[i].downloadStatus.message
          );
          singleMsgContainer.appendChild(fileWarning);
        }
      }
    }
  }
  if (emojis) {
    const emojiContainer = createEmojiContainer(emojis);
    singleMsgContainer.appendChild(emojiContainer);
  }
  if (msgType && msgType === 2 && internal) {
    const deletedNote = deletedByAdmin
      ? createDeleteNote(
          `Deleted by ${sanitizeHTML(
            deletedByAdmin
          )} on ${updateDate}, ${updateTime}`
        )
      : createDeleteNote(`Deleted on ${updateDate}, ${updateTime}`);
    singleMsgContainer.appendChild(deletedNote);
  } else if (msg && msgType === 2 && !internal) {
    const deletedNote = createDeleteNote("Message deleted");
    singleMsgContainer.appendChild(deletedNote);
  }
  if (botMessage && !renderGenericBotMessage(botMessage)) {
    const content = JSON.parse(botMessage.content) || {};
    const botBlockMsg = createBotBlockMessage(content);
    singleMsgContainer.appendChild(botBlockMsg);
  }
  return singleMsgContainer;
}

function generateMsgElements(singleMsgObj) {
  const builtMsg = buildSingleMsg(singleMsgObj);
  return builtMsg;
}

function renderGenericBotMessage(botMessage) {
  if (
    botMessage &&
    (botMessage.name === "Zoom Workflow" || botMessage.name === "Polls")
  ) {
    return true;
  }
}

function noMsgsFound() {
  const noMsgsElement = document.createElement("div");
  noMsgsElement.className = "empty-chat";
  noMsgsElement.innerText = "No messages found";
  return noMsgsElement;
}

function replaceSpaces(string) {
  return string.replaceAll(" ", "%20");
}

/* ||||||||||||||||||||||||||||||||||||||||||||||||||||||||||| */
/*     Begin invoking functions to construct the view here     */

/* ||||||||||||||||||||||||||||||||||||||||||||||||||||||||||| */

function generateSingleSession(sessionData) {
  const chatCont = document.getElementById("chat-stream-container");
  if (sessionData.length < 1) {
    chatCont.appendChild(noMsgsFound());
    return;
  }
  let currentMaxDateString = sessionData[0].date;
  let currentMaxDate = new Date(currentMaxDateString);
  chatCont.appendChild(createDateHeader(currentMaxDateString));
  for (let i = 0; i < sessionData.length; i += 1) {
    let currentElementDate = new Date(sessionData[i].date);
    if (currentElementDate > currentMaxDate) {
      currentMaxDateString = sessionData[i].date;
      currentMaxDate = new Date(currentMaxDateString);
      chatCont.appendChild(createDateHeader(currentMaxDateString));
    }
    chatCont.appendChild(generateMsgElements(sessionData[i]));
  }
}

init();
