import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

        const supabaseUrl = 'https://wbobyrbdrjnrhwhzypip.supabase.co'
        const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indib2J5cmJkcmpucmh3aHp5cGlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNDU4NDMsImV4cCI6MjA5MzcyMTg0M30.HIqiK8Zc3bV8YJSZwvhgG-Jd0t64wOuH3VqvCV4Ggww'
        
        export const supabase = createClient(supabaseUrl, supabaseKey)