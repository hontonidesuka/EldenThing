package game;

import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.MoveActorAction;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.FancyGroundFactory;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.World;
import game.actor.DancingLion;
import game.actor.FurnaceGolem;
import game.actor.Player;
import game.actor.SuspiciousTrader;
import game.environment.*;
import game.item.*;
import game.maps.GateItem;
import game.maps.BeluratMap;
import game.maps.BeluratSewers;
import game.maps.StageFront;
import game.spawners.Graveyard;
import game.spawners.ManFlySpawner;
import game.spawners.SpiritSpawner;
import game.tokens.ArrowToken;
import game.tokens.BlastToken;
import game.tokens.StunToken;
import game.weapon.*;
import game.weapon.weaponart.Lifesteal;
import game.weapon.weaponart.Memento;
import game.weapon.weaponart.Quickstep;

import java.util.Arrays;
import java.util.List;

/**
 * The main class to start the game.
 * Created by:
 * @author Adrian Kristanto
 * Modified by: Jasmine Subroto
 *
 */
public class Application {

    public static void main(String[] args) {
        Display display = new Display();

        World world = new World(new Display());

        FancyGroundFactory groundFactory = new FancyGroundFactory(new Dirt(),
                new Wall(), new Floor(), new Puddle());


        List<String> map = Arrays.asList(
                "..........~~~~~~~...~~~~~~~......~...........",
                "~..........~~~~~....~~~~~~...................",
                "~~.........~~~~.....~~~~~~...................",
                "~~~..#####..~~.....~~~~~~~...................",
                "~~~..#___#........~~~~~~~~~..................",
                "~~~..#___#.......~~~~~~.~~~..................",
                "~~~..##_##......~~~~~~.......................",
                "~~~~...........~~~~~~~...........~~..........",
                "~~~~~.........~~~~~~~~.......~~~~~~~.........",
                "~~~~~~.......~~~~~~~~~~.....~~~~~~~~.........");

        GameMap gameMap = new GameMap("Gravesite Plain", groundFactory, map);
        world.addGameMap(gameMap);

        BeluratMap beluratMap = new BeluratMap();
        world.addGameMap(beluratMap);

        BeluratSewers beluratSewers = new BeluratSewers();
        world.addGameMap(beluratSewers);

        StageFront stageFront = new StageFront();
        world.addGameMap(stageFront);

        // BEHOLD, ELDEN THING!
        for (String line : FancyMessage.TITLE.split("\n")) {
            new Display().println(line);
            try {
                Thread.sleep(200);
            } catch (Exception exception) {
                exception.printStackTrace();
            }
        }

        Player player = new Player("Tarnished", '@', 15000, 100, 5);
        world.addPlayer(player, gameMap.at(7, 4));

        FurnaceGolem furnaceGolem = new FurnaceGolem();
        gameMap.at(15, 4).addActor(furnaceGolem);

        DancingLion dancingLion = new DancingLion(beluratMap);
        stageFront.at(5, 5).addActor(dancingLion);

        SuspiciousTrader suspiciousTrader = new SuspiciousTrader();
        gameMap.at(6, 4).addActor(suspiciousTrader);

        gameMap.at(10, 7).addItem(new ShortSword(player, new Memento()));
        gameMap.at(9,7).addItem(new GreatKnife(player,new Lifesteal()));
        gameMap.at(10,9).addItem(new GreatKnife(player,new Quickstep()));
        gameMap.at(8,8).addItem(new FlaskOfHealing());
        gameMap.at(8,7).addItem(new FlaskOfRejuvenation());
        gameMap.at(17,7).addItem(new BlastToken());
        gameMap.at(7,7).addItem(new StunToken());
        gameMap.at(10,1).addItem(new ArrowToken());

        gameMap.at(8,5).addItem(new ShadowFragment());
        gameMap.at(5,7).addItem(new ShadowFragment());
        gameMap.at(10,6).addItem(new ShadowFragment());
        gameMap.at(10,5).addItem(new ShadowFragment());
        gameMap.at(8,2).addItem(new ShadowFragment());


        beluratMap.at(9,6).setGround(new Graveyard(20, new SpiritSpawner()));
        beluratMap.at(15,9).setGround(new Graveyard(20, new SpiritSpawner()));
        beluratMap.at(20,3).setGround(new Graveyard(20, new SpiritSpawner()));


        beluratSewers.at(20,8).setGround(new Graveyard(15,new ManFlySpawner()));
        beluratSewers.at(17,6).setGround(new Graveyard(15,new ManFlySpawner()));
        beluratSewers.at(10,9).setGround(new Graveyard(15,new ManFlySpawner()));

        GateItem gateItem = new GateItem("Gate", 'H', false);
        GateItem sewersGate = new GateItem("Sewers Gate", 'H', false);
        GateItem towerGate = new GateItem("Tower Gate", 'H', false);
        GateItem stageFrontGate = new GateItem("Stage Front Gate", 'H', false);

        // GraveSite gate
        ActionList actionLists = new ActionList();
        if (beluratSewers.at(1,4).containsAnActor())
        {
            display.println("Cannot move to Belurat Sewers as an actor is in spawning point ");
        }
        else {
            actionLists.add(new MoveActorAction(beluratSewers.at(1, 4), "to Belurat Sewers"));
        }

        if (beluratMap.at(16,5).containsAnActor())
        {
            display.println("Cannot move to Belurat, Tower Settlement as an actor is in spawning point ");
        }
        else
        {
            actionLists.add(new MoveActorAction(beluratMap.at(16, 5), "to Belurat, Tower Settlement"));
        }
        gateItem.addSampleAction(actionLists);
        gameMap.at(44,4).addItem(gateItem);

        // Belurat Sewers Gate
        ActionList sewerLists = new ActionList();
        sewerLists.add(new MoveActorAction(gameMap.at(1,4), "to Graveside Plain"));
        sewersGate.addSampleAction(sewerLists);
        beluratSewers.at(1,5).addItem(sewersGate);

        // Belurat, Tower Settlement
        ActionList towerLists = new ActionList();
        towerLists.add(new MoveActorAction(gameMap.at(1,4), "to Graveside Plain"));
        towerGate.addSampleAction(towerLists);
        beluratMap.at(22,6).addItem(towerGate);

        // gate to StageFront from Tower Settlment
        ActionList stageFrontList = new ActionList();
        stageFrontGate.addSampleAction(stageFrontList);
        beluratMap.at(20, 1).addItem(stageFrontGate);

        if(stageFront.at(8, 4).containsAnActor()){
            display.println("Cannot move to StageFront as an actor is in spawning point ");
        }
        else{
            stageFrontList.add(new MoveActorAction(stageFront.at(8, 4), "to Stage Front"));
        }

        world.run();
    }
}
