import { UserDataFunctions, DataConnection, FabricItem } from '@microsoft/fabric-user-data-functions';

const udf = new UserDataFunctions();

const DATA_AGENT_URL = "https://api.fabric.microsoft.com/v1/workspaces/42b5c67e-c030-4c17-a91c-3d3e8d7e7c00/dataagents/b73b442c-36dc-4811-8535-c1389498edd9/aiassistant/openai";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

/**
 * Proxy function that calls the Data Agent API using the Fabric token
 * obtained from the data connection binding.
 */
udf.func(
  'chatWithAgent',
  async (messages: ChatMessage[], fabricConnection: FabricItem): Promise<string> => {
    const token = fabricConnection.getAccessToken();

    const response = await fetch(DATA_AGENT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new Error(`Data Agent API error ${response.status}: ${response.statusText}. ${errorBody}`);
    }

    const result = await response.json() as Record<string, unknown>;
    const choices = result.choices as Array<{ message?: { content?: string } }> | undefined;
    const content =
      choices?.[0]?.message?.content ??
      (result as { content?: string }).content ??
      "No response from Data Agent.";

    return content;
  },
  [new DataConnection("holidaysModel", "fabricConnection")]
);
