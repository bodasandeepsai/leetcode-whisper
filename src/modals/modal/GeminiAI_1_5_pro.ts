import {
  GenerateResponseParamsType,
  GenerateResponseReturnType,
  ModalInterface,
} from '../../interface/ModalInterface'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { generateObjectResponce } from '../utils'
import { VALID_MODELS } from '@/constants/valid_modals'

export class GeminiAI_1_5_pro implements ModalInterface {
  name = 'gemini_2.0_flash'
  private apiKey: string = ''

  init(apiKey: string) {
    this.apiKey = apiKey
  }

  async generateResponse(
    props: GenerateResponseParamsType
  ): GenerateResponseReturnType {
    try {
      const google = createGoogleGenerativeAI({
        apiKey: this.apiKey,
      })

      // Try primary model first, then fallback candidates if the model
      // is not found or not supported for the requested method.
      const primaryModelId =
        VALID_MODELS.find((model) => model.name === this.name)?.model || ''

      // A small fallback list to try common GeminI model ids that may
      // differ between API versions or projects. Keep the primary first.
      const fallbackModelIds = [
        primaryModelId,
        'gemini-1.5-pro',
        'gemini-1.5',
        'text-bison-001',
      ].filter(Boolean)

      let lastError: any = null
      for (const modelId of fallbackModelIds) {
        try {
          const model = google(modelId)
          const data = await generateObjectResponce({
            model,
            messages: props.messages,
            systemPrompt: props.systemPrompt,
            prompt: props.prompt,
            extractedCode: props.extractedCode,
          })

          return {
            error: null,
            success: data.object,
          }
        } catch (err: any) {
          // If the error indicates model not found or unsupported, try next
          // candidate. Otherwise bubble up the error after recording it.
          lastError = err
          const msg = String(err?.message || err)
          if (
            /not found|404|is not found|not supported/i.test(msg) ||
            /model.*not.*found/i.test(msg)
          ) {
            // try next model id
            continue
          }
          // non-model-related error -> rethrow
          throw err
        }
      }

      // All attempts failed; return the last error for visibility
      return { error: lastError, success: null }
    } catch (error: any) {
      return { error, success: null }
    }
  }
}
