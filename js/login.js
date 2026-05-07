   import { supabase } from './supabase-config.js'

window.fazerLogin = async function() {
    const email = document.getElementById('email').value
    const password = document.getElementById('senha-input').value

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    })

    if (error) {
        alert("Erro: " + error.message)
    } else {
        window.location.href = "adm.html"
    }
}
    

    



    window.alternarVisualizacao = function() {
        const senhaInput = document.getElementById('senha-input');
        const toggleIcon = document.getElementById('toggle-password');
        
        if (senhaInput.type === 'password') {
            senhaInput.type = 'text';
            toggleIcon.innerText = '🙈';
        } else {
            senhaInput.type = 'password';
            toggleIcon.innerText = '👁️';
        }
}
