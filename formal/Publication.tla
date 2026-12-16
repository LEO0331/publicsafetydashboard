---- MODULE Publication ----
EXTENDS Naturals, FiniteSets
CONSTANT Revisions
VARIABLES current, approved, withdrawn, hidden, staged
vars == <<current, approved, withdrawn, hidden, staged>>
Init == /\ current = 0 /\ approved = {} /\ withdrawn = {} /\ hidden = FALSE /\ staged = 0
Publishable == current # 0 /\ current \in approved /\ current \notin withdrawn /\ ~hidden
Stage(r) == /\ r \in Revisions \ withdrawn /\ staged' = r /\ UNCHANGED <<current, approved, withdrawn, hidden>>
Approve == /\ staged # 0 /\ staged \notin withdrawn
           /\ current' = staged /\ approved' = approved \cup {staged}
           /\ withdrawn' = IF current # 0 /\ current # staged THEN withdrawn \cup {current} ELSE withdrawn
           /\ staged' = 0 /\ UNCHANGED hidden
Withdraw(r) == /\ r \in Revisions /\ withdrawn' = withdrawn \cup {r}
               /\ current' = IF current = r THEN 0 ELSE current
               /\ staged' = IF staged = r THEN 0 ELSE staged
               /\ UNCHANGED <<approved, hidden>>
Hide == /\ hidden' = TRUE /\ UNCHANGED <<current, approved, withdrawn, staged>>
Unhide == /\ hidden' = FALSE /\ UNCHANGED <<current, approved, withdrawn, staged>>
Crash == /\ staged' = 0 /\ UNCHANGED <<current, approved, withdrawn, hidden>>
Next == (\E r \in Revisions: Stage(r) \/ Withdraw(r)) \/ Approve \/ Hide \/ Unhide \/ Crash
Spec == Init /\ [][Next]_vars
TypeOK == /\ current \in Revisions \cup {0} /\ staged \in Revisions \cup {0}
          /\ approved \subseteq Revisions /\ withdrawn \subseteq Revisions /\ hidden \in BOOLEAN
NoWithdrawn == current \notin withdrawn
ApprovedCurrent == current = 0 \/ current \in approved
NoHiddenPublic == hidden => ~Publishable
====
