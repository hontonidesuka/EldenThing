# FIT2099 Assignment (Semester 2, 2024)

```
`7MM"""YMM  `7MMF'      `7MM"""Yb. `7MM"""YMM  `7MN.   `7MF'    MMP""MM""YMM `7MMF'  `7MMF'`7MMF'`7MN.   `7MF' .g8"""bgd  
  MM    `7    MM          MM    `Yb. MM    `7    MMN.    M      P'   MM   `7   MM      MM    MM    MMN.    M .dP'     `M  
  MM   d      MM          MM     `Mb MM   d      M YMb   M           MM        MM      MM    MM    M YMb   M dM'       `  
  MMmmMM      MM          MM      MM MMmmMM      M  `MN. M           MM        MMmmmmmmMM    MM    M  `MN. M MM           
  MM   Y  ,   MM      ,   MM     ,MP MM   Y  ,   M   `MM.M           MM        MM      MM    MM    M   `MM.M MM.    `7MMF'
  MM     ,M   MM     ,M   MM    ,dP' MM     ,M   M     YMM           MM        MM      MM    MM    M     YMM `Mb.     MM  
.JMMmmmmMMM .JMMmmmmMMM .JMMmmmdP' .JMMmmmmMMM .JML.    YM         .JMML.    .JMML.  .JMML..JMML..JML.    YM   `"bmmmdPY  
```

## Contributors
Jasmine Subroto, Vanshika Gupta, Rebecca Lim, Clarisse Tandra

## Assignment 3 Contribution Log Spreadsheet
https://docs.google.com/spreadsheets/d/1lsha0GGqN1EbYZWDXd3cNbSX-61bkH4tHq_VzDsvp4k/edit?usp=sharing

## A3 REQ4
Classes:
1. Token (higher level)
2. TokenPower (interface)
3. BlastToken, StunToken, ArrowToken (extends Token, implement TokenPower), StunAction, BlastAction, ArrowAction (implement TokenPower).

Functionality:
3 Token that can be picked up. Once in player's inventory, it can be used by the player. 
1. BlastToken - Blast adjacent enemies 3 blocks away (Enemy will move 3 blocks back away from player).
2. StunToken - Stun adjacent enemies for 2 ticks + 5 damage over the 2 ticks. 
3. ArrowToken - Damage all adjacent enemies 3 blocks away in all direction.
Tokens can only be used once, dissapears from inventory after 1 use.

## REQ4 Story
The Tarnished walked alone in the wastelands, his enemies closing in. In the dust, he found three ancient tokens, each glowing with power.

BlastToken – A fiery relic, ready to send enemies flying 3 blocks back with a single burst of energy. Once used, it vanishes from the Tarnished’s grip.
StunToken – A cold blue gem, capable of stunning enemies for two ticks and dealing 5 damage over time. It disappears after releasing its shocking force.
ArrowToken – Sharp and gleaming, it unleashed a deadly barrage, damaging all enemies within 3 blocks in every direction before fading away.
Each token held immense power, but only for a moment. The Tarnished knew they could turn the tide of any battle – once.


## Approved by Minhua on 17 Oct 2024.