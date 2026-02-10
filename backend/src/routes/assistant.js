import { assistantApp } from '../agents/assistant.js'; //
import { HumanMessage, AIMessage } from "@langchain/core/messages";
export async function assistantRoutes(fastify) {
    fastify.post('/chat', async (request, reply) => {
        const { message, history, currentFilters } = request.body;
        try {
            // 1. Convert plain history into LangChain messages
            const formattedHistory = history.map((msg) => msg.role === 'user' ? new HumanMessage(msg.content) : new AIMessage(msg.content));
            // 2. THE FIX: Invoke the LangGraph app instead of echoing
            const result = await assistantApp.invoke({
                messages: [...formattedHistory, new HumanMessage(message)],
                filters: currentFilters
            });
            const lastMsg = result.messages[result.messages.length - 1];
            if (!lastMsg) {
                return reply.send({
                    reply: "",
                    updatedFilters: result.filters,
                    history: result.messages
                });
            }
            return reply.send({
                reply: lastMsg.content,
                updatedFilters: result.filters, // This updates the UI sidebar
                history: result.messages
            });
        }
        catch (error) {
            fastify.log.error(error);
            return reply.status(500).send({ error: "AI Assistant failed" });
        }
    });
}
//# sourceMappingURL=assistant.js.map