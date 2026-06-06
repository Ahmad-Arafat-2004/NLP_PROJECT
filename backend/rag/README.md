# RAG Pipeline — Phase 2 (Not Yet Implemented)

This folder will contain the Retrieval-Augmented Generation (RAG) components for the MEU chatbot.

## Planned files

| File | Description |
|---|---|
| `chunker.py` | Split extracted JSON docs into overlapping token chunks (512 tokens, 64 overlap) |
| `embedder.py` | Compute multilingual embeddings using `intfloat/multilingual-e5-base` |
| `vector_store.py` | Build and persist a FAISS index from embedded chunks |
| `retriever.py` | Query the FAISS index and return Top-K relevant chunks |

## Configuration (from `finetuning/config.yaml`)

```yaml
embedding_model: intfloat/multilingual-e5-base
chunk_size: 512
chunk_overlap: 64
top_k: 5
vector_store: faiss
```

## Phase 2 integration point

`chatbot/pipeline.py` will import `rag.retriever.retrieve` and inject
retrieved context into the bilingual prompt template before calling the
fine-tuned model.

---
*Phase 2 — to be implemented after fine-tuning is complete.*
*Project: NLP Course — Dr. Maria Yousef | Middle East University*
