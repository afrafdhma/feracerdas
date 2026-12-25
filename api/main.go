package main

import (
	"log"
	"net/http"
)

func routes() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"service":"api","status":"ok"}`))
	})
	return mux
}

func main() {
	log.Fatal(http.ListenAndServe(":8080", routes()))
}
