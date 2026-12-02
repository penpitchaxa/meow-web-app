document.getElementById('btn_next').addEventListener('click', function(e) {
    e.preventDefault(); 
    let isValid = true;

    
    function checkEmpty(inputId, starId) {
        const inputEl = document.getElementById(inputId);
        const starEl = document.getElementById(starId);
        
        
        if (inputEl.value.trim() === '') {
            inputEl.classList.add('error_border');
            
            isValid = false; 
        } else {
            inputEl.classList.remove('error_border'); 
        }
    }


    checkEmpty('activity_name', 'star_activity_name');
    checkEmpty('activity_date', 'star_date');
    checkEmpty('group_size', 'star_group_size');
    checkEmpty('place', 'star_place');
    checkEmpty('signup_deadline', 'star_deadline');

   
    if (!isValid) {
        
       alert('กรอกข้อมูลให้ครบ')
    }
  
});