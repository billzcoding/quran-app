import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const geminiApiKey = process.env.GEMINI_API_KEY!;
const embedModelName = process.env.GEMINI_EMBED_MODEL || 'text-embedding-004';

if (!supabaseUrl || !supabaseKey || !geminiApiKey) {
  console.error("Missing env vars. Ensure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and GEMINI_API_KEY are set.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const genAI = new GoogleGenerativeAI(geminiApiKey);

async function delay(ms: number) {
  return new Promise( resolve => setTimeout(resolve, ms) );
}

async function main() {
  console.log(`Fetching ayahs without embeddings...`);
  
  const { data: ayahs, error: fetchError } = await supabase
    .from('ayahs')
    .select('id, text_uthmani, transliteration')
    .is('embedding', null)
    .limit(1000); 

  if (fetchError) {
    console.error("Error fetching ayahs:", fetchError);
    return;
  }

  if (!ayahs || ayahs.length === 0) {
    console.log("✅ All ayahs have been embedded.");
    return;
  }

  console.log(`Found ${ayahs.length} ayahs to embed. Processing...`);

  const model = genAI.getGenerativeModel({ model: embedModelName });
  let successCount = 0;

  for (const ayah of ayahs) {
    try {
      const textToEmbed = `Arabic: ${ayah.text_uthmani}\nTransliteration: ${ayah.transliteration}`;
      
      const result = await model.embedContent(textToEmbed);
      const embedding = result.embedding.values;

      const { error: updateError } = await supabase
        .from('ayahs')
        .update({ embedding })
        .eq('id', ayah.id);

      if (updateError) {
        console.error(`❌ Failed to update Supabase for Ayah ${ayah.id}:`, updateError);
      } else {
        successCount++;
        if (successCount % 50 === 0) {
          console.log(`Embedded ${successCount} ayahs...`);
        }
      }
      
      // Gentle delay to respect free tier rate limits
      await delay(300); 

    } catch (error) {
      console.error(`❌ Failed to embed Ayah ${ayah.id}:`, error);
    }
  }

  console.log(`✅ Finished batch. Embedded ${successCount}/${ayahs.length}.`);
  console.log(`Run the script again if there are more remaining!`);
}

main().catch(console.error);