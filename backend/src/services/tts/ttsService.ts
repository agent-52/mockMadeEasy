
import crypto from "crypto"
import { createTtsEntry, findAudioLink } from "../../db/ttsQueries"
import { uploadAudio } from "./cloudStorage"
import { generateTtsBuffer } from "./edgeTts"


async function getOrCreateAudio(text:string) :Promise<string | null>{
    
    const textHash = crypto.createHash("sha256").update(text).digest("hex")
    
    //check if audio exist logic
    let audioLink:string = ""
    try {
        const ttsLink = await findAudioLink(textHash )
        if(ttsLink != null){
            audioLink = ttsLink
            return audioLink
        }
        
    } catch (error) {
        // A cache read failure should not prevent generating a new question clip.
        console.error("TTS cache lookup failed; generating audio instead.", error)
    }

    //audio creation logic
    try {
        const audioBuffer = await generateTtsBuffer(text)
        //save it to cloud , get link
        if(!audioBuffer) return null
        const audioUrl = await uploadAudio(audioBuffer, textHash)
        
        //save it to db
        if (audioUrl) {
            try {
                await createTtsEntry(textHash, text, audioUrl)
            } catch (error) {
                // Keep the generated URL usable even if caching is temporarily unavailable.
                console.error("TTS cache write failed.", error)
            }
        }
        return audioUrl
    } catch (error) {
        console.log("the error on the tts logic is:- ", error)
        return null
    }

    

}


export {getOrCreateAudio}
