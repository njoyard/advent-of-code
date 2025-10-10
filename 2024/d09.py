from common import run_day, n_to_m

def reader(s):
  return list(map(int, s.strip()))

def file_checksum(fid, start, fsize):
  return fid * n_to_m(start, start + fsize - 1)
  
def defrag(diskmap):
  ck = 0
  pos = 0
  fileids = list(range(len(diskmap) // 2 + 1))

  while len(diskmap):
    # Get next file
    fid, *fileids = fileids
    fsize, *diskmap = diskmap
    ck = ck + file_checksum(fid, pos, fsize)
    pos = pos + fsize

    if len(diskmap):
      # Get next free space slot
      space, *diskmap = diskmap

      while space and len(diskmap):
        # Pop last file and id from the end
        lsize = diskmap.pop()
        lid = fileids.pop()

        if lsize > space:
          # Use file partially
          advance = space
          ck = ck + file_checksum(lid, pos, space)

          # Push back the remaining size
          diskmap.append(lsize - space)
          fileids.append(lid)
        else:
          # Use file completely
          advance = lsize
          ck = ck + file_checksum(lid, pos, lsize)
          
          # Pop free space from the end of the disk
          if len(diskmap):
            diskmap.pop()
        
        space = space - advance
        pos = pos + advance
  
  return ck

def defrag2(diskmap):
  # Build lists of files and spaces
  files = []
  spaces = []
  is_file = True
  pos = 0
  for size in diskmap:
    if is_file:
      files.append({'size': size, 'pos': pos})
    else:
      spaces.append({'size': size, 'pos': pos})
    pos = pos + size
    is_file = not is_file

  for file in reversed(files):
    for space in spaces:
      if space['pos'] > file['pos']:
        break

      if space['size'] >= file['size']:
        file['pos'] = space['pos']
        space['pos'] = space['pos'] + file['size']
        space['size'] = space['size'] - file['size']
        break

  ck = 0
  for fid, file in enumerate(files):
    ck = ck + file_checksum(fid, file['pos'], file['size'])
  return ck

def part1(diskmap):
   return defrag(diskmap)

def part2(diskmap):
   return defrag2(diskmap)

run_day(9, part1, part2, reader=reader)
