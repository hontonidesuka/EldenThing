package game.maps;

import edu.monash.fit2099.engine.positions.FancyGroundFactory;
import edu.monash.fit2099.engine.positions.GameMap;
import game.environment.Dirt;
import game.environment.Puddle;
import game.environment.Wall;

import java.util.Arrays;

public class StageFront extends GameMap {
    public StageFront(){
        super("Stage Front", new FancyGroundFactory(new Puddle(), new Wall(), new Dirt()),
                Arrays.asList(
                        "#################",
                        "#~~~..........~~#",
                        "#~~~...........~#",
                        "#~~.............#",
                        "#............~~~#",
                        "#..........~~~~~#",
                        "#######...#######"
                ));
    }
}
