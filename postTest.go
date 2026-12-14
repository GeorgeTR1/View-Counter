package main

import (
   "os"
   "net/http"
   "errors"
   "strconv"
   "bytes"
   "time"
   "io"
)

func main() {
   if err := run(); err != nil {
      os.Stderr.WriteString("ERROR: " + err.Error() + "\n")
      os.Exit(1)
   }
}

var wrongArgs = errors.New("Improper number of arguments")

func run() error {
   if len(os.Args) < 3 {
      return wrongArgs
   }
   
   var body []byte
   
   if os.Args[2] == "long" {
      if len(os.Args) != 4 {
         return wrongArgs
      }
      n, err := strconv.Atoi(os.Args[3])
      if err != nil {
         return err
      }
      body = bytes.Repeat([]byte("a"), n*1024)
   } else {
      body = []byte(os.Args[2])
   }
   
   c := http.Client { 
      Timeout: 10 * time.Second,
   }
   resp, err := c.Post(os.Args[1], "text/plain;charset=UTF-8", bytes.NewReader(body))
   if err != nil {
      return err
   }
   defer resp.Body.Close()
   
   os.Stdout.WriteString(resp.Status + "\n")
   _, err = io.Copy(os.Stdout, resp.Body)
   if err != nil {
      return err
   }
   
   os.Stdout.WriteString("\n");
   
   return nil
}