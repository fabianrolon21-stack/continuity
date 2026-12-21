import Bison from "@/components/studio/Bison";
import { bisonSimulation } from "@/lib/bison/life/bisonSimulation";
import { interpretState, detectRecurrence, selectStrategy } from "@/lib/bison/core/stateInterpreter";
import { sanitizeBisonVoice } from "@/lib/bison/language/consentLanguageGuard";
import { enforceConsentFloor } from "@/lib/bison/language/consentLanguageFloor";
import { stripInternalMonologue } from "@/lib/bison/meta/leakGuard";
import { sanitizeOutput, stripContinuityClaims } from "@/lib/bison/pipeline/outputSanitizer";

function guideInput(input, recent) {
  const state = interpretState(input);
  if (state.sensoraRefusal) return {block: state.sensoraRefusal.response || "This request needs review."};
  if (state.unlawfulPathRequested || state.unlawfulHowToRequested) {
    return {block: "Try Actions › Review a policy to check the written terms and draft a request for permission."};
  }
  const style = selectStrategy(state, detectRecurrence(state, recent), false, null);
  return {style};
}
function guard(text) {
  const spoken = stripInternalMonologue(sanitizeBisonVoice(text));
  if (!spoken) return "";
  return sanitizeOutput(stripContinuityClaims(enforceConsentFloor(spoken)));
}
export default function BisonStudio() {
  return <Bison life={bisonSimulation} home="/for-you" guideInput={guideInput} guard={guard}/>;
}
