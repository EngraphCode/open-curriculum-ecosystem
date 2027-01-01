# Prints each pair of stops that stand at one point, a pair on a line.
BEGIN { FS = "," }
NR > 1 {
  point = $2 "," $3
  if (point in name) print name[point] "," $1
  name[point] = $1
}
