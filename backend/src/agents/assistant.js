import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { BaseMessage } from "@langchain/core/messages";
// Define the conversation state
const AgentState = Annotation.Root({
    messages: Annotation({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    }),
    filters: Annotation({
        reducer: (x, y) => ({ ...x, ...y }),
        default: () => ({}),
    }),
});
// Define your tools and workflow logic here...
const workflow = new StateGraph(AgentState)
    .addNode("agent", async (state) => {
    // Your LLM logic
    return { messages: [] };
})
    .setEntryPoint("agent");
// FINAL FIX: This is the ONLY place assistantApp should be declared.
// It is a NAMED EXPORT.
export const assistantApp = workflow.compile();
//# sourceMappingURL=assistant.js.map