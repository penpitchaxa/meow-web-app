const qCheck = document.getElementById('q_check');
const qContainer = document.getElementById('questions_container');
const qList = document.getElementById('questions_list');
const btnAddQ = document.getElementById('btn_add_question');
const ageCheck = document.getElementById('age_check');
const ageContainer = document.getElementById('age_input_container');
const ageInput = document.getElementById('min_age_input');
const startTime = document.getElementById('StartTime');
const endTime = document.getElementById('EndTime');


if (qCheck) {
    qCheck.addEventListener('change', function() {
        qContainer.style.display = this.checked ? 'block' : 'none';
        if (this.checked && qList.querySelectorAll('.question_item').length === 0) {
            if (btnAddQ) btnAddQ.click();
        }
    });
}

if (btnAddQ) {
    btnAddQ.addEventListener('click', function() {
        const currentQuestions = qList.querySelectorAll('.question_item').length;
        if (currentQuestions < 5) {
            const newDiv = document.createElement('div');
            newDiv.className = 'question_item';
            newDiv.style.cssText = 'margin-bottom: 15px;'; 
            
            newDiv.innerHTML = `
                <div style="display: flex; gap: 10px; align-items: center;">
                    <button type="button" class="btn_remove_q" style="background: #6C4ED9; color: white; border: none; border-radius: 50%; width: 25px; height: 25px; cursor: pointer; font-weight: bold; flex-shrink: 0;">-</button>
                    <input type="text" name="QuestionTexts" class="form_control q_input" placeholder="Add Question">
                </div>
                <small class="error_text q_error_msg" style="display: none; margin-left: 35px; color: var(--error-default);">Please enter your question.</small>
            `;
            qList.appendChild(newDiv);
            
            newDiv.querySelector('.btn_remove_q').addEventListener('click', function() {
                newDiv.remove();
                btnAddQ.style.display = 'block';
            });
            
            if (qList.querySelectorAll('.question_item').length === 5) {
                btnAddQ.style.display = 'none'; 
            }
        }
    });
}

if (ageCheck && ageContainer && ageInput) {
    ageInput.disabled = !ageCheck.checked;

    ageCheck.addEventListener('change', function() {
        if (this.checked) {
            ageContainer.style.display = 'block';
            ageInput.disabled = false; 

            if (!ageInput.value || ageInput.value < 1) {
                ageInput.value = 15;
            }
        } else {
            ageContainer.style.display = 'none';
            ageInput.disabled = true; 
        }
    });
}

if (ageInput) {
    ageInput.addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9]/g, '');
        if (this.value !== '') {
            let num = parseFloat(this.value);
            
            if (num < 1) {
                this.value = 1; 
            } else if (num > 99) {
                this.value = 99; 
            }
        }
    });
}

const groupSizeInput = document.getElementById('group_size');
if (groupSizeInput) {
    groupSizeInput.addEventListener('input', function() {
         this.value = this.value.replace(/[^0-9]/g, '');
        if (this.value !== '') {
            let num = parseFloat(this.value);
            if (num < 1) {
                this.value = 1; 
            } else if (num > 9999) {
                this.value = 9999; 
            }
        }
    });
}


document.getElementById('btn_next').addEventListener('click', function(e) {
    e.preventDefault(); 
    let isValid = true;

   
    function checkEmpty(inputId, starId, errorMsgId) {
        const inputEl = document.getElementById(inputId);
        const errorMsgEl = document.getElementById(errorMsgId);
        if (!inputEl) return;
        
        let targetBorderEl = inputEl;

       
        if (inputId === 'category') {
            const triggerEl = inputEl.parentElement.querySelector('.custom-select__trigger');
            if (triggerEl) {
                targetBorderEl = triggerEl;
            }
        }
        
    
        if (inputId === 'StartTime' || inputId === 'EndTime') {
            const container = inputEl.nextElementSibling;
            if (container && container.classList.contains('picker-container')) {
                const timeTrigger = container.querySelector('.time-trigger');
                if (timeTrigger) targetBorderEl = timeTrigger;
            }
        }
        

        if (inputEl.closest('.date-picker-wrapper')) {
            targetBorderEl = inputEl.closest('.date-picker-wrapper');
        }

        if (inputEl.value.trim() === '') {
            targetBorderEl.classList.add('error_border');
            if (errorMsgEl) errorMsgEl.style.display = 'block';
            isValid = false; 
        } else {
            targetBorderEl.classList.remove('error_border'); 
            if (errorMsgEl) errorMsgEl.style.display = 'none';
        }
    }
    
   
    checkEmpty('activity_name', 'star_activity_name','er_activity_name');
    checkEmpty('category', 'star_category','er_activity_category'); 
    checkEmpty('activity_date', 'star_date','er_activity_date');
    checkEmpty('group_size', 'star_group_size', null);
    checkEmpty('place', 'star_place','er_activity_place');
    checkEmpty('signup_deadline', 'star_deadline','er_sign_up_deadline');
    checkEmpty('StartTime', 'star_start_time', 'er_start_time');
    checkEmpty('EndTime', 'star_end_time', 'er_end_time');

    const activityDateInput = document.getElementById('activityDateHidden').value;
    const deadlineInput = document.getElementById('closeDateHidden').value;

    if (activityDateInput && deadlineInput) {
        const actDate = new Date(activityDateInput);
        actDate.setHours(0, 0, 0, 0); 

        const closeDate = new Date(deadlineInput);
        closeDate.setHours(0, 0, 0, 0); 

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const errDateMsg = document.getElementById('er_activity_date');
        const errDeadlineMsg = document.getElementById('er_sign_up_deadline');
        
        const diffTime = actDate.getTime() - closeDate.getTime(); 
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        
        if (errDateMsg) errDateMsg.innerText = 'Please enter activity date.';
        if (errDeadlineMsg) errDeadlineMsg.innerText = 'Please enter sign-up deadline.';

        const actDateWrapper = document.getElementById('activity_date').closest('.date-picker-wrapper');
        const deadlineWrapper = document.getElementById('signup_deadline').closest('.date-picker-wrapper');

        if (actDate < today) {
            if (actDateWrapper) actDateWrapper.classList.add('error_border');
            if (errDateMsg) {
                errDateMsg.innerText = 'The activity date cannot be in the past.';
                errDateMsg.style.display = 'block';
            } 
            isValid = false;
            
        } else if (diffDays < 2) {
            if (deadlineWrapper) deadlineWrapper.classList.add('error_border');
            if (errDeadlineMsg) {
                errDeadlineMsg.innerText = 'The sign-up deadline must be at least 2 days before the activity date.';
                errDeadlineMsg.style.display = 'block'; 
            }
            isValid = false;
        
        } else {
            if (actDateWrapper) actDateWrapper.classList.remove('error_border');
            if (deadlineWrapper) deadlineWrapper.classList.remove('error_border');
            if (errDateMsg) errDateMsg.style.display = 'none';
            if (errDeadlineMsg) errDeadlineMsg.style.display = 'none';
        }
    }

   
    if (startTime && endTime) {
        const startVal = startTime.value; 
        const endVal = endTime.value;
        const errEndTimeMsg = document.getElementById('er_end_time');

     
        let targetEndTimeBorder = endTime;
        const container = endTime.nextElementSibling;
        if (container && container.classList.contains('picker-container')) {
            const timeTrigger = container.querySelector('.time-trigger');
            if (timeTrigger) targetEndTimeBorder = timeTrigger;
        }

        if (startVal && endVal) {
            if (startVal >= endVal) { 
                targetEndTimeBorder.classList.add('error_border');
                if (errEndTimeMsg) {
                    errEndTimeMsg.innerText = 'End time must be after start time.';
                    errEndTimeMsg.style.display = 'block';
                }
                isValid = false;
            } else {
                targetEndTimeBorder.classList.remove('error_border');
                if (errEndTimeMsg) errEndTimeMsg.style.display = 'none';
            }
        } else {
            if (!endVal) {
                targetEndTimeBorder.classList.add('error_border');
                isValid = false;


                
            }
        }
    }

    if (qCheck && qCheck.checked) {
        const qItems = document.querySelectorAll('.question_item');
        const errNoQuestion = document.getElementById('err_msg_no_question'); 

        if (qItems.length === 0) {
            if (errNoQuestion) errNoQuestion.style.display = 'block'; 
            isValid = false;
        } else {
            if (errNoQuestion) errNoQuestion.style.display = 'none'; 
            
            qItems.forEach((item, index) => {
                const input = item.querySelector('.q_input');
                const errorMsg = item.querySelector('.q_error_msg');
                
                if (input.value.trim() === '') {
                    input.classList.add('error_border');
                    if (errorMsg) errorMsg.style.display = 'block';
                    isValid = false; 
                } else {
                    input.classList.remove('error_border');
                    if (errorMsg) errorMsg.style.display = 'none';
                }
            });
        }
    } else {
        const errNoQuestion = document.getElementById('err_msg_no_question');
        if (errNoQuestion) errNoQuestion.style.display = 'none';
    }
    
    
    if (isValid) {
        document.getElementById('activity_form').submit();
    }
});