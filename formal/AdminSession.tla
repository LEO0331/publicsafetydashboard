---- MODULE AdminSession ----
EXTENDS Naturals
VARIABLES clock, issued, touched, active, generation, sessionGeneration
vars == <<clock, issued, touched, active, generation, sessionGeneration>>
Init == /\ clock = 0 /\ issued = 0 /\ touched = 0 /\ active = FALSE /\ generation = 0 /\ sessionGeneration = 0
Valid == active /\ generation = sessionGeneration /\ clock < issued + 4 /\ clock < touched + 2
Login == /\ issued' = clock /\ touched' = clock /\ active' = TRUE /\ sessionGeneration' = generation /\ UNCHANGED <<clock,generation>>
Tick == /\ clock < 6 /\ clock' = clock + 1 /\ UNCHANGED <<issued,touched,active,generation,sessionGeneration>>
Use == /\ Valid /\ touched' = clock /\ UNCHANGED <<clock,issued,active,generation,sessionGeneration>>
Logout == /\ active' = FALSE /\ UNCHANGED <<clock,issued,touched,generation,sessionGeneration>>
Rotate == /\ generation < 2 /\ generation' = generation + 1 /\ active' = FALSE /\ UNCHANGED <<clock,issued,touched,sessionGeneration>>
Next == Login \/ Tick \/ Use \/ Logout \/ Rotate
Spec == Init /\ [][Next]_vars
TimeOK == issued <= touched /\ touched <= clock
Revoked == ~active => ~Valid
Expired == clock >= issued + 4 \/ clock >= touched + 2 => ~Valid
====
