# Backend/summarizer.py
from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI

llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite", max_retries=3)

PROMPT_TEMPLATE = """A user asked: "{question}"

The query returned {row_count} row(s) with columns: {columns}.
Here are up to 10 sample rows: {preview}

Write a single short sentence (max 30 words) summarizing what the results show.
Describe the pattern or answer the question — do not just repeat the raw data."""


def summarize_results(question, columns, rows):
    if not rows:
        return "The query returned no rows."

    preview = rows[:10]
    prompt = PROMPT_TEMPLATE.format(
        question=question,
        row_count=len(rows),
        columns=", ".join(columns),
        preview=preview,
    )
    response = llm.invoke([HumanMessage(content=prompt)])

    # Extract plain text cleanly whether response.content is a string or a list of blocks
    if isinstance(response.content, list):
        text_parts = [
            block.get("text", "") if isinstance(block, dict) else str(block)
            for block in response.content
        ]
        return "".join(text_parts).strip()

    return str(response.content).strip()
