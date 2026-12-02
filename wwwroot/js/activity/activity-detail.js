const configEl = document.getElementById('activity-config');
const globalActivityId = configEl ? configEl.dataset.activityId : '';
const globalUserName = configEl ? configEl.dataset.userName : '';
const globalUserAvatar = configEl ? configEl.dataset.userAvatar : '/assets/image/profile-default.svg';
const globalUserId = configEl ? configEl.dataset.userId : '';

document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll('.comment-text').forEach(el => {
        if (!el.querySelector('.mention-link')) {
            el.innerHTML = formatMentions(el.innerHTML);
        }
    });
});

document.addEventListener('click', async function (e) {

    if (e.target.classList.contains('toggle-more')) {
        const btn = e.target;
        const activityId = btn.dataset.activityId;
        let skip = parseInt(btn.dataset.skip);

        const res = await fetch(`/Comment/LoadMore?activityId=${activityId}&skip=${skip}`);
        const data = await res.json();
        const comments = data.comments;

        comments.forEach(comment => {
            const showRepliesHtml = comment.replyCount > 0 
            ? `<p class="label toggle-replies" data-comment-id="${comment.id}" data-count="${comment.replyCount}">
                 <img src="/assets/icon/show.svg" alt="reply icon" class="reply-icon-img" />
                 <span>Show replies (${comment.replyCount})</span>
               </p>` 
            : '';

            const html = `
                <div class="comment-item" data-comment-id="${comment.id}">
                    <div class="comment-box" data-userid="${comment.userId}">
                        <img src="${comment.profilePicture ?? '/assets/image/profile-default.svg'}" class="avatar"/>
                        <div class="detail">
                            <p class="acc-name">${comment.userName}</p>
                            <p class="comment-text">${comment.content}</p>
                            <p class="label reply-btn">reply</p>
                            ${showRepliesHtml}
                        </div>
                    </div>
                    <div class="replies hidden"></div>
                </div>
            `;
            btn.insertAdjacentHTML('beforebegin', html);
        });

        btn.dataset.skip = skip + comments.length;
        if (!data.hasMore) {
            btn.remove();
        }
        
        return; 
    }

    if (e.target.classList.contains('reply-btn')) {
        const btn = e.target;
        const commentItem = btn.closest('.comment-item');
        if (!commentItem) return;
    
        const mainCommentId = commentItem.dataset.commentId;
    
        document.querySelectorAll('.reply-input-container').forEach(el => el.remove());
    
        const commentBox = btn.closest('.comment-box');
        const nameElement = commentBox.querySelector('.acc-name, .username-text');
        const username = nameElement ? nameElement.innerText.trim() : '';
        const mentionedUserId = commentBox.dataset.userid || "";
        const tagPrefix = username ? `@${username} ` : '';
    
        const repliesContainer = commentItem.querySelector('.replies');
        if (!repliesContainer) return;
    
        repliesContainer.classList.remove('hidden');
    
        const replyInputBox = document.createElement('div');
        replyInputBox.className = 'comment-box reply-input-container reply-item';
        replyInputBox.innerHTML = `
            <img src="${globalUserAvatar}" class="avatar" />
            <div class="detail" style="width: 100%;">
                <input type="text" class="sub-reply-input"
                       data-mentioned-user-id="${mentionedUserId}"
                       placeholder="Write a reply..."
                       data-main-comment-id="${mainCommentId}"
                       style="width: 100%;" />
            </div>
        `;
    
        repliesContainer.insertAdjacentElement('beforeend', replyInputBox);
    
        const inputField = replyInputBox.querySelector('.sub-reply-input');
        if (tagPrefix) {
            inputField.value = tagPrefix;
        }
    
        setTimeout(() => inputField.focus(), 50);
        return;
    }

    const toggleBtn = e.target.closest('.toggle-replies');
    if (toggleBtn) {
        const count = toggleBtn.dataset.count;
        const container = toggleBtn.closest('.comment-item').querySelector('.replies');
    
        if (!container.classList.contains('loaded')) {
            const commentId = toggleBtn.dataset.commentId;
            const res = await fetch(`/Reply/GetByComment?commentId=${commentId}`);
            const replies = await res.json();
            
            replies.forEach(r => {
                container.insertAdjacentHTML('beforeend', `
                    <div class="comment-box reply" data-userid="${r.userId}">
                        <a style="text-decoration:none;" href="/Profile/Index?username=${r.userName}">
                            <img src="${r.profilePicture ?? '/assets/image/profile-default.svg'}" class="avatar" />
                        </a>  
                        <div class="detail">
                            <a style="text-decoration:none;" href="/Profile/Index?username=${r.userName}">
                                <p class="acc-name">${r.userName}</p>
                            </a>
                            <p class="comment-text">${r.content}</p>
                            <p class="label reply-btn reply">reply</p> 
                        </div>
                    </div>
                `);
            });
            container.classList.add('loaded');
        }
    
        container.classList.toggle('hidden');
        
        if (container.classList.contains('hidden')) {
            toggleBtn.innerHTML = `
                <img src="/assets/icon/show.svg" alt="reply icon" class="reply-icon-img" />
                <span>Show replies (${count})</span>
            `;
        } else {
            toggleBtn.innerHTML = `
                <img src="/assets/icon/hide.svg" alt="hide icon" class="reply-icon-img" />
                <span>Hide replies</span>
            `;
        }
        return;
    }

    if (!e.target.closest('.reply-input-container')) {
        document.querySelectorAll('.reply-input-container').forEach(el => el.remove());
    }

});

document.addEventListener("keypress", function (e) {

    if (e.target.classList.contains('sub-reply-input')) {
        if (e.key === "Enter" || e.keyCode === 13) {
            e.preventDefault();

            const inputField = e.target;
            const content = inputField.value.trim();
            const mainCommentId = inputField.getAttribute("data-main-comment-id");
            const mentionedUserId = inputField.dataset.mentionedUserId || "";

            if (content === "") return;
            inputField.disabled = true;

            fetch('/Reply/Create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    activityId: globalActivityId,
                    commentId: mainCommentId,
                    content: content,
                    mentionedUserId: mentionedUserId
                })
            })
            .then(async response => {
                if (response.ok) {
                    const data = await response.json();
            
                    const newReplyHtml = `
                    <div class="comment-box reply" data-userid="${globalUserId}">
                        <img src="${globalUserAvatar}" class="avatar" />
                        <div class="detail">
                            <p class="acc-name">${globalUserName}</p>
                            <p class="comment-text">${data.formattedContent}</p>
                            <p class="label reply-btn reply">reply</p> 
                        </div>
                    </div>
                `;

                    const container = inputField.closest('.comment-item').querySelector('.replies');
                    container.classList.remove('hidden'); 
                    container.insertAdjacentHTML('beforeend', newReplyHtml);

                    inputField.closest('.reply-input-container').remove();
                } else if (response.status === 401) {
                    alert("please log in to reply");
                    inputField.disabled = false;
                } else {
                    alert("Something went wrong while posting the reply");
                    inputField.disabled = false;
                }
            })
            .catch(() => {
                alert("can't connect to server");
                inputField.disabled = false;
            });
        }
    }

    if (e.target.id === 'mainCommentInput') {
        if (e.key === "Enter" || e.keyCode === 13) {
            e.preventDefault();

            const inputField = e.target;
            const content = inputField.value.trim();
            const activityId = inputField.getAttribute("data-activity-id");

            if (content === "") return;
            inputField.disabled = true;

            fetch('/Comment/Create', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    activityId: activityId,
                    content: content
                })
            })
            .then(async response => { 
                if (response.ok) {
                    const data = await response.json(); 
                    const newCommentId = data.id;

                    const newCommentHtml = `
                        <div class="comment-item" data-comment-id="${newCommentId}">
                            <div class="comment-box" data-userid="${globalUserId}"> 
                                <img src="${globalUserAvatar}" class="avatar" />
                                <div class="detail">
                                    <p class="acc-name">${globalUserName}</p>
                                    <p class="comment-text">${content}</p>
                                    <p class="label reply-btn">reply</p>
                                </div>
                            </div>
                            <div class="replies hidden"></div>
                        </div>
                    `;

                    const firstComment = document.querySelector('.comment-item');
                    if (firstComment) {
                        firstComment.insertAdjacentHTML('beforebegin', newCommentHtml);
                    } else {
                        inputField.closest('.comment-box').insertAdjacentHTML('afterend', newCommentHtml);
                    }

                    inputField.value = ""; 
                } else if (response.status === 401) {
                    alert("Please log in to comment");
                } else {
                    alert("Error posting comment");
                }
            })
            .finally(() => {
                inputField.disabled = false;
                inputField.focus();
            });
        }
    }
});